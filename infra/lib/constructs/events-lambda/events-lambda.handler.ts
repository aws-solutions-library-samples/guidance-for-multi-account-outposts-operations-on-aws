/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { AlarmHelper } from '@amzn/ee-alarm-helper';
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns';
import type { Handler } from 'aws-lambda';
import { injectLambdaContext, Logger } from '@aws-lambda-powertools/logger';
import middy from '@middy/core';

import { EventAlarmMessage } from '../../models/alarm-message';
import { ClientFactory } from '../../utils/client-factory';
import { EC2InstanceStateChangeNotification, isEc2InstanceStateNotification } from './models/ec2-state-change';
import { MetricsMap } from './models/metrics-map';
import { isScheduledCheck, ScheduledCheck } from './models/scheduled-check';
import { isThresholdUpdate, ThresholdUpdate } from './models/threshold-update';
import { createEc2Snapshot } from './snapshot/ec2-snapshot';

const config = {
  namespace: process.env.APP_NAMESPACE!,
  region: process.env.AWS_REGION!,
  topicArn: process.env.APP_INTERVENTION_TOPIC_ARN!,
  instanceTypes: JSON.parse(process.env.APP_INSTANCETYPES!) as string[],
  outpostId: process.env.APP_OUTPOST_ID!,
};

// Set env var LOG_LEVEL to DEBUG for more output
const logger = new Logger({
  serviceName: 'EventsLambda',
  persistentLogAttributes: {
    config,
  },
});

const clientFactory = new ClientFactory(config);

const alarmHelper = new AlarmHelper({
  namespace: config.namespace,
  outpostId: config.outpostId,
});

type EventType = EC2InstanceStateChangeNotification | ScheduledCheck | ThresholdUpdate;

const lambdaHandler: Handler<EventType> = async (event, ctx) => {
  let tenantAccount: string;

  if (isEc2InstanceStateNotification(event)) {
    logger.debug('Reacting to an EC2 state change');
    tenantAccount = event.account;
  } else if (isScheduledCheck(event)) {
    logger.debug('Scheduled check event');
    tenantAccount = event.account;
  } else if (isThresholdUpdate(event)) {
    logger.debug('Threshold update');
    tenantAccount = event.account;
  } else {
    logger.warn('Unknown event type!', { event });
    return;
  }

  clientFactory.setPartitionFromFunctionArn(ctx.invokedFunctionArn);

  const snapshot = await createEc2Snapshot({ account: tenantAccount, clientFactory });

  const alertsHard: MetricsMap = {};

  for (const instanceType of config.instanceTypes) {
    const { hardAlarm } = await alarmHelper.describeAlarm({
      account: tenantAccount,
      metricNS: 'AWS/Outposts',
      metricName: 'UsedInstanceType_Count',
      resourcesType: instanceType,
    });
    if (typeof hardAlarm?.Threshold !== 'undefined') {
      alertsHard[instanceType] = hardAlarm.Threshold;
    }
  }

  const sns = clientFactory.forCurrentAccount(SNSClient);

  const message: EventAlarmMessage = {
    type: 'EventAlarmMessage',
    resourceType: 'EC2',
    desiredStateByInstanceType: {},
    tenantAccount,
  };

  for (const [instanceType, alert] of Object.entries(alertsHard)) {
    const current = snapshot[instanceType] ?? 0;

    message.desiredStateByInstanceType[instanceType] = {
      hardLimit: alert,
      transitToAlarm: true,
    };

    if (typeof alert !== 'undefined') {
      if (current >= alert) {
        logger.warn(`TRIGGERING INTERVENTION`, { instanceType, currentUsage: current, alarmThreshold: alert });
      } else {
        logger.debug(`Value is below alert threshold, no intervention triggered. `, {
          instanceType,
          currentUsage: current,
          alarmThreshold: alert,
        });
        message.desiredStateByInstanceType[instanceType].transitToAlarm = false;
      }
    }
  }

  if (Object.keys(message.desiredStateByInstanceType).length) {
    await sns.send(
      new PublishCommand({
        Message: JSON.stringify(message),
        TopicArn: config.topicArn,
      }),
    );
  }
};

export const handler = middy(lambdaHandler).use(injectLambdaContext(logger, { clearState: true }));
