/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { Dimension } from '@aws-sdk/client-cloudwatch';
import {
  getInstanceTypesAvailableAsMetricsQueries,
  getInstanceTypesUsedAsMetricsQueries,
  getS3TotalAsMetricsQueries,
  getVolumeTypeAvailableAsMetricsQueries,
  getVolumeTypeUsedAsMetricsQueries,
  toGetMetricDataCommandInput,
} from '../../utils/metrics';

export const getMetricDataCommandInput = (props: {
  outpostAccountDimensions: Dimension[][];
  outpostAccountInstanceTypeDimensions: Dimension[][];
  outpostDimensions: Dimension[];
  outpostInstanceTypeDimensions: Dimension[][];
  outpostVolumeTypeDimensions: Dimension[][];
}) => {
  const MetricDataQueries = [
    ...props.outpostInstanceTypeDimensions.map(getInstanceTypesUsedAsMetricsQueries),
    ...props.outpostInstanceTypeDimensions.map(getInstanceTypesAvailableAsMetricsQueries),
    ...props.outpostVolumeTypeDimensions.map(getVolumeTypeUsedAsMetricsQueries),
    ...props.outpostVolumeTypeDimensions.map(getVolumeTypeAvailableAsMetricsQueries),
    getS3TotalAsMetricsQueries(props.outpostDimensions),
  ];
  return toGetMetricDataCommandInput(MetricDataQueries);
};
