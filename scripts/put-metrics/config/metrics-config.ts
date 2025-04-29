/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { StandardUnit } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { Dimension } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { getMetricConfigs } from '../utils/metrics.ts';
import {
  accountS3MetricNames,
  connectedStatusMetricNames,
  ebsInterdependentMetricNames,
  ebsMetricNames,
  ec2FamilyMetricNames,
  ec2MetricNames,
  ec2UsedInstanceTypeMetricNames,
  MetricName,
  outpostS3MetricNames,
} from './types/metrics-types.ts';

export type MetricConfig = {
  metricName: MetricName;
  unit: StandardUnit;
  namespace: string;
  dimensionValues: Dimension[][];
  minimum: number;
  maximum: number;
  minimumDelta: number;
  maximumDelta: number;
  isInteger?: boolean;
};

export type MetricsConfig = {
  metrics: MetricConfig[];
  maximumTotalMetrics: number;
};

export const metricsConfig: MetricsConfig = {
  maximumTotalMetrics: 200,
  metrics: [
    ...getMetricConfigs(false, [
      ...ec2MetricNames,
      ...ec2FamilyMetricNames,
      ...outpostS3MetricNames,
      ...accountS3MetricNames,
      ...ebsMetricNames,
      ...ebsInterdependentMetricNames,
      ...connectedStatusMetricNames,
    ]),
    ...getMetricConfigs(true, ec2UsedInstanceTypeMetricNames),
  ],
};
