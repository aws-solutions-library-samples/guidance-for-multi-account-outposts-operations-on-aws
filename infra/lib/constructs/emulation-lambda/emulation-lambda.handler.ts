/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { injectLambdaContext, Logger } from '@aws-lambda-powertools/logger';
import { CloudWatchClient, PutMetricDataCommand } from '@aws-sdk/client-cloudwatch';
import { EC2Client, InstanceStateName, paginateDescribeInstances } from '@aws-sdk/client-ec2';
import middy from '@middy/core';

import { ClientFactory } from '../../utils/client-factory';
import { ResourceNames } from '../../utils/resource-names';

const config = {
  namespace: process.env.APP_NAMESPACE!,
  region: process.env.AWS_REGION!,
  tenant: process.env.APP_TENANT!,
  outpostId: process.env.APP_OUTPOST_ID!,
  instanceTypes: JSON.parse(process.env.APP_INSTANCETYPES!) as string[],
};

// Set env var LOG_LEVEL to DEBUG for more output
const logger = new Logger({
  serviceName: 'EmulationLambda',
  persistentLogAttributes: {
    config,
  },
});

const clientFactory = new ClientFactory(config);

const cw = clientFactory.forCurrentAccount(CloudWatchClient);

const runningStates: string[] = [
  InstanceStateName.pending,
  InstanceStateName.running,
  InstanceStateName.stopping,
  InstanceStateName.shutting_down,
];

type InstanceTypeMap = Record<string, number>;

const lambdaHandler = async () => {
  const ec2 = await clientFactory.forTenantAccount(
    EC2Client,
    config.tenant,
    ResourceNames.lookupRoleName(clientFactory.namespace),
  );

  const instanceTypeMap: InstanceTypeMap = config.instanceTypes.reduce((prev, curr) => ({ ...prev, [curr]: 0 }), {});

  for await (const page of paginateDescribeInstances({ client: ec2 }, {})) {
    for (const instance of page.Reservations?.flatMap((reservation) => reservation.Instances) ?? []) {
      const { InstanceType, State } = instance!;
      if (runningStates.includes(State?.Name ?? '')) {
        const prev = instanceTypeMap[InstanceType!] ?? 0;
        instanceTypeMap[InstanceType!] = prev + 1;
      }
    }
  }

  for (const [instanceType, count] of Object.entries(instanceTypeMap)) {
    logger.debug(`Setting Metric [${instanceType}] to [${count}]`, {
      instanceType,
      count,
    });
    await cw.send(
      new PutMetricDataCommand({
        Namespace: 'AWS/Outposts',
        MetricData: [
          {
            MetricName: 'UsedInstanceType_Count',
            Value: count,
            Timestamp: new Date(),
            Dimensions: [
              { Name: 'Account', Value: config.tenant },
              { Name: 'OutpostId', Value: config.outpostId },
              { Name: 'InstanceType', Value: instanceType },
            ],
            Unit: 'Count',
          },
        ],
      }),
    );
  }
};

export const handler = middy(lambdaHandler).use(injectLambdaContext(logger, { clearState: true }));
