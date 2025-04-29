/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  GetMetricDataCommandInput,
  GetMetricDataCommandOutput,
} from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/commands/GetMetricDataCommand.ts';
import {
  Dimension,
  MetricDataQuery,
  MetricDataResult,
} from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { toId } from './dimensions.ts';

const getMetricDataQueriesCurried =
  (Namespace: string) =>
  (MetricName: string) =>
  (Dimensions: Dimension[]): MetricDataQuery => {
    return {
      Id: toId(MetricName, Dimensions),
      MetricStat: {
        Period: 5 * 60,
        Stat: 'Average',
        Metric: {
          Namespace,
          MetricName,
          Dimensions,
        },
      },
    };
  };
const getMetricDataQueriesOutpostsCurried = getMetricDataQueriesCurried('AWS/Outposts');
const getMetricDataQueriesOutpostsS3Curried = getMetricDataQueriesCurried('AWS/S3Outposts');
const hourAsMilliseconds = 60 * 60000;

export const getInstanceTypesUsedAsMetricsQueries = getMetricDataQueriesOutpostsCurried('UsedInstanceType_Count');
export const getInstanceTypesAvailableAsMetricsQueries =
  getMetricDataQueriesOutpostsCurried('AvailableInstanceType_Count');
export const getVolumeTypeAvailableAsMetricsQueries = getMetricDataQueriesOutpostsCurried(
  'EBSVolumeTypeCapacityAvailabilityGB',
);
export const getS3TotalAsMetricsQueries = getMetricDataQueriesOutpostsS3Curried('OutpostTotalBytes');
export const getVolumeTypeUsedAsMetricsQueries = getMetricDataQueriesOutpostsCurried(
  'EBSVolumeTypeCapacityUtilizationGB',
);
export const getS3UsedAsMetricsQueries = getMetricDataQueriesOutpostsS3Curried('AccountUsedBytes');
export const getS3FreeAsMetricsQueries = getMetricDataQueriesOutpostsS3Curried('OutpostFreeBytes');

export const toGetMetricDataCommandInput = (
  MetricDataQueries: MetricDataQuery[] | undefined,
): GetMetricDataCommandInput => ({
  StartTime: new Date(Date.now() - hourAsMilliseconds),
  EndTime: new Date(),
  MetricDataQueries,
});
export const getMetricValueCurried =
  (getMetricDataCommandOutput: GetMetricDataCommandOutput) =>
  (dimensions: Dimension[]) =>
  (metricName: string): number | undefined => {
    const values = getMetricDataCommandOutput.MetricDataResults?.find(
      (metricDataResult: MetricDataResult) => metricDataResult.Id === toId(metricName, dimensions),
    )?.Values;
    return values && values[0];
  };
