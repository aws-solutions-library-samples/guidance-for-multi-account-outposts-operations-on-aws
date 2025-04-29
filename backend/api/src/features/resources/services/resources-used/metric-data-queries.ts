/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { Dimension } from '@aws-sdk/client-cloudwatch';
import {
  getInstanceTypesUsedAsMetricsQueries,
  getS3FreeAsMetricsQueries,
  getS3TotalAsMetricsQueries,
  getS3UsedAsMetricsQueries,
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
    ...props.outpostAccountInstanceTypeDimensions.map(getInstanceTypesUsedAsMetricsQueries),
    ...props.outpostAccountDimensions.map(getS3UsedAsMetricsQueries),
    ...props.outpostInstanceTypeDimensions.map(getInstanceTypesUsedAsMetricsQueries),
    ...props.outpostVolumeTypeDimensions.map(getVolumeTypeUsedAsMetricsQueries),
    getS3FreeAsMetricsQueries(props.outpostDimensions),
    getS3TotalAsMetricsQueries(props.outpostDimensions),
  ];
  return toGetMetricDataCommandInput(MetricDataQueries);
};
