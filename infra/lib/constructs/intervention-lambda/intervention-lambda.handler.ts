/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  EC2Client,
  Instance,
  InstanceStateName,
  paginateDescribeInstances,
  StopInstancesCommand,
  TerminateInstancesCommand,
} from '@aws-sdk/client-ec2';
import {
  AttachRolePolicyCommand,
  DetachRolePolicyCommand,
  IAMClient,
  NoSuchEntityException,
} from '@aws-sdk/client-iam';
import type { SNSHandler } from 'aws-lambda';
import { Logger, injectLambdaContext } from '@aws-lambda-powertools/logger';
import middy from '@middy/core';
import eventNormalizer from '@middy/event-normalizer';

import type {
  AlarmMessage,
  CloudWatchAlarmMessage,
  EventAlarmEBSMessage,
  EventAlarmEc2Message,
  EventAlarmMessage,
  EventAlarmS3Message,
} from '../../models/alarm-message';
import { isEventAlarmMessage } from '../../models/alarm-message';
import { ClientFactory } from '../../utils/client-factory';
import { ResourceNames } from '../../utils/resource-names';

const config = {
  namespace: process.env.APP_NAMESPACE!,
  region: process.env.AWS_REGION!,
  tenantRoleName: process.env.APP_TENANT_ROLE_NAME!,
  tenants: JSON.parse(process.env.APP_TENANTS!) as string[],
  ec2InterventionMode: process.env.APP_EC2_INTERVENTION_MODE! as 'none' | 'stop' | 'terminate',
};

// Set env var LOG_LEVEL to DEBUG for more output
const logger = new Logger({
  serviceName: 'InterventionLambda',
  persistentLogAttributes: {
    config,
  },
});

const clientFactory = new ClientFactory(config);

/**
 * Revoke the ecs:RunInstances permission from a tenant when the usage is over the CloudWatch threshold (transit to ALARM), and restore the permission when the usage is back to normal (transit out of ALARM).
 * @param event SNS event containing CloudWatch alarm message
 * @param ctx Lambda context
 */
const lambdaHandler: SNSHandler = async (event, ctx) => {
  clientFactory.setPartitionFromFunctionArn(ctx.invokedFunctionArn);
  for (const record of event.Records) {
    const alarmMessage = record.Sns.Message as unknown as AlarmMessage; // eventNormalizer Middleware has done the JSON.parse

    let eventAlarmMessage: EventAlarmMessage;
    try {
      eventAlarmMessage = parseAlarm(alarmMessage);
    } catch (err) {
      if ((err as Error).name === 'UnsupportedAlarmError') {
        logger.error('Unsupported Alarm', err as Error);
        return;
      }
      throw err;
    }

    switch (eventAlarmMessage.resourceType) {
      case 'EC2':
        await ec2Intervention(eventAlarmMessage);
        break;
      case 'S3':
        await s3Intervention(eventAlarmMessage);
        break;
      case 'EBS':
        await ebsIntervention(eventAlarmMessage);
        break;
      default:
        logger.error(`Intervention not implemented.`);
        break;
    }
  }
};

export const handler = middy(lambdaHandler)
  .use(injectLambdaContext(logger, { clearState: true }))
  .use(eventNormalizer());

const interventionCommon = async (tenantAccount: string | undefined, policyName: string, transitToAlarm: boolean) => {
  const accounts = tenantAccount ? [tenantAccount] : config.tenants;
  const permissionFn = transitToAlarm ? denyAction : resumeAction;
  await Promise.all(accounts.map((account) => permissionFn(account, policyName)));
};

const ec2Intervention = async ({ tenantAccount, desiredStateByInstanceType }: EventAlarmEc2Message) => {
  for (const [instanceType, desiredState] of Object.entries(desiredStateByInstanceType)) {
    const policyName = ResourceNames.denyRunInstancePolicyName(config.namespace, instanceType);

    await interventionCommon(tenantAccount, policyName, desiredState.transitToAlarm);

    if (desiredState.transitToAlarm) {
      await terminateEc2Instances(tenantAccount, instanceType, desiredState.hardLimit);
    }
  }
};

const ebsIntervention = async ({ tenantAccount, instanceType, transitToAlarm }: EventAlarmEBSMessage) => {
  if (!instanceType) {
    throw new Error('Missing volume type');
  }

  const policyName = ResourceNames.denyCreateVolumePolicyName(config.namespace, instanceType);
  await interventionCommon(tenantAccount, policyName, transitToAlarm);
};

const s3Intervention = async ({ tenantAccount, transitToAlarm }: EventAlarmS3Message) => {
  const policyName = ResourceNames.denyS3OutpostsPolicyName(config.namespace);
  await interventionCommon(tenantAccount, policyName, transitToAlarm);
};

class UnsupportedAlarmError extends Error {
  constructor(message: string | undefined) {
    super(message);
    this.name = 'UnsupportedAlarmError';
  }
}

/**
 * Alarm message parsing dispatcher.
 * @param message An alarm message.
 * @returns
 */
function parseAlarm(message: AlarmMessage): EventAlarmMessage {
  if (isEventAlarmMessage(message)) {
    logger.debug('Incoming message from eventing system', { event: message });
    return message;
  }

  // EC2 alarms message are ignored to avoid double intervention

  if (message.AlarmName.includes('S3Outposts')) {
    return parseS3Alarm(message);
  }

  if (message.AlarmName.includes('EBSVolumeTypeCapacityUtilizationGB')) {
    return parseEBSAlarm(message);
  }

  throw new UnsupportedAlarmError(`Unsupported alarm: ${message.AlarmName}.`);
}

/**
 * Get tenant accout and the state of the alarm from an alarm message.
 * @param message A CloudWatch message from S3Outposts alarms.
 * @returns
 */
function parseS3Alarm(message: CloudWatchAlarmMessage) {
  logger.debug('Incoming S3 alarm message', { event: message });
  const intoAlarm = message.NewStateValue === 'ALARM';
  const tenantAccount = message.Trigger.Dimensions!.find((elm) => elm.name === 'AccountId')?.value ?? '';
  return { tenantAccount, resourceType: 'S3', transitToAlarm: intoAlarm } as EventAlarmS3Message;
}

function parseEBSAlarm(message: CloudWatchAlarmMessage) {
  logger.debug('Incoming EBS alarm message', { event: message });
  const intoAlarm = message.NewStateValue === 'ALARM';
  // VolumeType should always be present
  const volumeType = message.Trigger.Dimensions!.find((elm) => elm.name === 'VolumeType')?.value ?? '';
  const tenantAccount = '';
  return {
    tenantAccount,
    resourceType: 'EBS',
    instanceType: volumeType,
    transitToAlarm: intoAlarm,
  } as EventAlarmEBSMessage;
}

async function denyAction(tenantAccount: string, policyName: string) {
  const iam = await clientFactory.forTenantAccount(
    IAMClient,
    tenantAccount,
    ResourceNames.interventionRoleName(config.namespace),
  );

  const PolicyArn = ResourceNames.policyARN(clientFactory.partition, tenantAccount, policyName);
  await iam.send(
    new AttachRolePolicyCommand({
      RoleName: config.tenantRoleName,
      PolicyArn,
    }),
  );
}

async function resumeAction(tenantAccount: string, policyName: string) {
  const iam = await clientFactory.forTenantAccount(
    IAMClient,
    tenantAccount,
    ResourceNames.interventionRoleName(config.namespace),
  );
  const PolicyArn = ResourceNames.policyARN(clientFactory.partition, tenantAccount, policyName);

  try {
    await iam.send(
      new DetachRolePolicyCommand({
        RoleName: config.tenantRoleName,
        PolicyArn,
      }),
    );
  } catch (err) {
    if ((err as NoSuchEntityException).name === 'NoSuchEntityException') {
      logger.debug('Policy was already detached'); // not an error, is expected to happen
    } else {
      throw err;
    }
  }
}

async function terminateEc2Instances(tenantAccount: string, instanceType: string, hardLimit: number) {
  const commonLogFields = {
    feature: 'EC2 Intervention',
    tenantAccount,
    instanceType,
    hardLimit,
  };
  logger.appendKeys(commonLogFields);

  logger.debug(`Starting enforcement`);

  if (config.ec2InterventionMode === 'none') {
    logger.debug(`Intervention mode is set to "none", taking no action`);
    return;
  }

  const ec2 = await clientFactory.forTenantAccount(
    EC2Client,
    tenantAccount,
    ResourceNames.interventionRoleName(config.namespace),
  );

  const instances: Instance[] = [];

  for await (const page of paginateDescribeInstances(
    { client: ec2 },
    {
      Filters: [
        {
          Name: 'instance-state-name',
          Values: [InstanceStateName.pending, InstanceStateName.running],
        },
        {
          Name: 'instance-type',
          Values: [instanceType],
        },
      ],
    },
  )) {
    const pageInstances = (page.Reservations?.flatMap((reservation) => reservation.Instances) ?? []) as Instance[];
    instances.push(...pageInstances);
  }

  const totalRunning = instances.length;

  if (totalRunning <= hardLimit) {
    logger.debug(`Running instances are within the limit. Taking no action.`, { totalRunning });

    return;
  }

  const instancesToStopCount = totalRunning - hardLimit;

  if (instancesToStopCount > 0) {
    // find the most recent N instances to stop
    const instancesToStop: Instance[] = [];
    for (const instance of instances) {
      if (([InstanceStateName.pending, InstanceStateName.running] as unknown[]).includes(instance.State?.Name)) {
        instancesToStop.push(instance);

        if (instancesToStop.length > instancesToStopCount) {
          // evict the oldest
          let oldestIdx = -1;
          let oldestTime = Number.MAX_SAFE_INTEGER;
          instancesToStop.forEach((stoppingCandidate, idx) => {
            const launch = stoppingCandidate.LaunchTime!.valueOf();
            if (launch < oldestTime) {
              oldestIdx = idx;
              oldestTime = launch;
            }
          });
          instancesToStop.splice(oldestIdx, 1);
        }
      }
    }

    const InstanceIds = instancesToStop.map((instance) => instance.InstanceId!);

    if (InstanceIds.length) {
      if (config.ec2InterventionMode === 'stop') {
        logger.debug(`Attempting to stop instances.`, { InstanceIds });
        await ec2.send(new StopInstancesCommand({ InstanceIds }));
      } else if (config.ec2InterventionMode === 'terminate') {
        logger.debug(`Attempting to terminate instances.`, { InstanceIds });
        await ec2.send(new TerminateInstancesCommand({ InstanceIds }));
      }
    } else {
      logger.debug(`No instances eligible to be stopped.`);
    }
  } else {
    logger.debug(`Nothing to do, waiting for instances to stop.`);
  }

  logger.removeKeys(Object.keys(commonLogFields));
}
