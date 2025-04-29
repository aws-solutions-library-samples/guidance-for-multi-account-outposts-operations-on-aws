/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  outpostAccountDimensions,
  outpostAccountInstanceTypeDimensions,
  outpostDimensions,
  outpostInstanceTypeDimensions,
  outpostVolumeTypeDimensions,
} from '../utils/dimensions.ts';
import {
  getInstanceTypesUsedAsMetricsQueries,
  getS3FreeAsMetricsQueries,
  getS3TotalAsMetricsQueries,
  getS3UsedAsMetricsQueries,
  getVolumeTypeUsedAsMetricsQueries,
  toGetMetricDataCommandInput,
} from '../utils/metrics.ts';

const MetricDataQueries = [
  ...outpostAccountInstanceTypeDimensions.map(getInstanceTypesUsedAsMetricsQueries),
  ...outpostAccountDimensions.map(getS3UsedAsMetricsQueries),
  ...outpostInstanceTypeDimensions.map(getInstanceTypesUsedAsMetricsQueries),
  ...outpostVolumeTypeDimensions.map(getVolumeTypeUsedAsMetricsQueries),
  getS3FreeAsMetricsQueries(outpostDimensions),
  getS3TotalAsMetricsQueries(outpostDimensions),
];

export const getMetricDataCommandInput = toGetMetricDataCommandInput(MetricDataQueries);
