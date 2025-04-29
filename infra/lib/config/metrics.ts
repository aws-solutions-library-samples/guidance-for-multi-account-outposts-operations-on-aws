/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { MetricProps } from 'aws-cdk-lib/aws-cloudwatch';

export type MetricNameLabel = Pick<MetricProps, 'metricName' | 'label'>;
export type MetricNamesUnits = { metricNames: string[]; units: string };

export const metricsWithLabels: Record<string, MetricNameLabel[]> = {
  ec2CapacityAvailabilityMetrics: [{ metricName: 'InstanceTypeCapacityAvailability', label: 'Type Availability (%)' }],
  ec2GhostMetrics: [{ metricName: 'UsedInstanceType_Count', label: 'Type Used (Count)' }],
  ec2UsedTypeMetrics: [{ metricName: 'UsedInstanceType_Count' }],
  outpostS3Metrics: [{ metricName: 'OutpostFreeBytes' }, { metricName: 'OutpostTotalBytes' }],
  accountS3Metrics: [{ metricName: 'AccountUsedBytes' }],
};

export const metricsWithUnits: Record<string, MetricNamesUnits[]> = {
  ebsMetrics: [
    { metricNames: ['EBSVolumeTypeCapacityAvailability', 'EBSVolumeTypeCapacityUtilization'], units: '%' },
    { metricNames: ['EBSVolumeTypeCapacityAvailabilityGB', 'EBSVolumeTypeCapacityUtilizationGB'], units: 'GB' },
  ],
  ec2FamilyMetrics: [
    { metricNames: ['InstanceFamilyCapacityAvailability', 'InstanceFamilyCapacityUtilization'], units: '%' },
  ],
  ec2TypeMetrics: [{ metricNames: ['AvailableInstanceType_Count', 'UsedInstanceType_Count'], units: 'Count' }],
};
