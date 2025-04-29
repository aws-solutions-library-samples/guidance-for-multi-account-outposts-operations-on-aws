/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CloudWatchClient, GetMetricDataCommand } from '@aws-sdk/client-cloudwatch';
import { fc, it } from '@fast-check/jest';
import { describe, expect, jest } from '@jest/globals';

import { retrieveMetricValues } from '../cloudwatch-client';

describe('CloudWatch client', () => {
  jest.mock('@aws-sdk/client-cloudwatch', () =>
    jest.requireActual('../../../../../__mocks__/@aws-sdk/client-cloudwatch'),
  );
  const cloudWatchClient = new CloudWatchClient({});
  it.prop([
    fc.date(),
    fc.date(),
    fc.string(),
    fc.integer(),
    fc.string(),
    fc.string(),
    fc.string(),
    fc.string(),
    fc.string(),
  ])(
    'Calls the CloudWatch service with the correct parameters',
    async (
      StartTime: Date,
      EndTime: Date,
      Id: string,
      Period: number,
      Stat: string,
      Namespace: string,
      MetricName: string,
      Name: string,
      Value: string,
    ) => {
      const getMetricDataCommandInput = {
        StartTime,
        EndTime,
        MetricDataQueries: [
          {
            Id,
            MetricStat: {
              Period,
              Stat,
              Metric: {
                Namespace,
                MetricName,
                Dimensions: [{ Name, Value }],
              },
            },
          },
        ],
      };
      await retrieveMetricValues(getMetricDataCommandInput);
      expect(cloudWatchClient.send).toHaveBeenCalledWith(new GetMetricDataCommand(getMetricDataCommandInput));
    },
  );
});
