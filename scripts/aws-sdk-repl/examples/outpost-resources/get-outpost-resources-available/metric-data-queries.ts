/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { outpostDimensions, outpostInstanceTypeDimensions, outpostVolumeTypeDimensions } from '../utils/dimensions.ts';
import {
  getInstanceTypesAvailableAsMetricsQueries,
  getInstanceTypesUsedAsMetricsQueries,
  getS3TotalAsMetricsQueries,
  getVolumeTypeAvailableAsMetricsQueries,
  getVolumeTypeUsedAsMetricsQueries,
  toGetMetricDataCommandInput,
} from '../utils/metrics.ts';

const MetricDataQueries = [
  ...outpostInstanceTypeDimensions.map(getInstanceTypesUsedAsMetricsQueries),
  ...outpostInstanceTypeDimensions.map(getInstanceTypesAvailableAsMetricsQueries),
  ...outpostVolumeTypeDimensions.map(getVolumeTypeUsedAsMetricsQueries),
  ...outpostVolumeTypeDimensions.map(getVolumeTypeAvailableAsMetricsQueries),
  getS3TotalAsMetricsQueries(outpostDimensions),
];

export const getMetricDataCommandInput = toGetMetricDataCommandInput(MetricDataQueries);
