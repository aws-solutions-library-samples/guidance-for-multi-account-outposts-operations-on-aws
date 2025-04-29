/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ConsoleHandler } from 'https://deno.land/std@0.160.0/log/handlers.ts';
import { CloudWatchClient } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/CloudWatchClient.ts';
import {
  GetMetricDataCommand,
  GetMetricDataCommandInput,
} from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/commands/GetMetricDataCommand.ts';
import { MetricDataQuery } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';

const consoleHandlerInfo = new ConsoleHandler('INFO');
const instanceTypesAsMetricsQueries = (instanceTypes: string[]): MetricDataQuery[] =>
  instanceTypes.map((instanceType) => ({
    Id: instanceType.replaceAll('.', '_'),
    MetricStat: {
      Metric: {
        Namespace: 'AWS/Outposts',
        MetricName: 'UsedInstanceType_Count',
        Dimensions: [
          { Name: 'OutpostId', Value: 'op-123456' },
          { Name: 'Account', Value: '111111' },
          { Name: 'InstanceType', Value: instanceType },
        ],
      },
      Period: 5 * 60,
      Stat: 'Maximum',
    },
  }));

export const awsSdkFunction = async () => {
  const client = new CloudWatchClient({ region: 'eu-west-2' });
  const minutesAgo = 60;
  const StartTime = new Date(Date.now() - minutesAgo * 60000);
  const EndTime = new Date();
  const getMetricDataCommandInput: GetMetricDataCommandInput = {
    StartTime,
    EndTime,
    MetricDataQueries: instanceTypesAsMetricsQueries(['m5.2xlarge']),
  };
  consoleHandlerInfo.log('Retrieving CloudWatch Metrics');
  const metrics = await client.send(new GetMetricDataCommand(getMetricDataCommandInput));
  consoleHandlerInfo.log('Retrieved CloudWatch Metrics');
  consoleHandlerInfo.log(JSON.stringify(metrics, null, '\t'));
};
