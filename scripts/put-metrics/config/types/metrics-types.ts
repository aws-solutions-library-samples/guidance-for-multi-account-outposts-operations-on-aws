/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export enum MetricNamespace {
  Outposts = 'AWS/Outposts',
  S3Outposts = 'AWS/S3Outposts',
}

export enum MetricUnit {
  Count = 'Count',
  Bytes = 'Bytes',
  Gigabytes = 'Gigabytes',
  Percent = 'Percent',
}

export enum MetricName {
  InstanceTypeCapacityAvailability = 'InstanceTypeCapacityAvailability',
  AvailableInstanceType_Count = 'AvailableInstanceType_Count',
  UsedInstanceType_Count = 'UsedInstanceType_Count',
  InstanceFamilyCapacityAvailability = 'InstanceFamilyCapacityAvailability',
  InstanceFamilyCapacityUtilization = 'InstanceFamilyCapacityUtilization',
  OutpostTotalBytes = 'OutpostTotalBytes',
  OutpostFreeBytes = 'OutpostFreeBytes',
  AccountUsedBytes = 'AccountUsedBytes',
  EBSVolumeTypeCapacityUtilization = 'EBSVolumeTypeCapacityUtilization',
  EBSVolumeTypeCapacityAvailability = 'EBSVolumeTypeCapacityAvailability',
  EBSVolumeTypeCapacityAvailabilityGB = 'EBSVolumeTypeCapacityAvailabilityGB',
  EBSVolumeTypeCapacityUtilizationGB = 'EBSVolumeTypeCapacityUtilizationGB',
  ConnectedStatus = 'ConnectedStatus',
}

export const ec2MetricNames: MetricName[] = [
  MetricName.InstanceTypeCapacityAvailability,
  MetricName.AvailableInstanceType_Count,
  MetricName.UsedInstanceType_Count,
];

export const ec2FamilyMetricNames: MetricName[] = [
  MetricName.InstanceFamilyCapacityAvailability,
  MetricName.InstanceFamilyCapacityUtilization,
];

export const ec2UsedInstanceTypeMetricNames = [MetricName.UsedInstanceType_Count];

export const outpostS3MetricNames = [MetricName.OutpostTotalBytes, MetricName.OutpostFreeBytes];

export const accountS3MetricNames = [MetricName.AccountUsedBytes];

export const ebsMetricNames = [MetricName.EBSVolumeTypeCapacityUtilizationGB];

export const ebsInterdependentMetricNames = [
  MetricName.EBSVolumeTypeCapacityAvailability,
  MetricName.EBSVolumeTypeCapacityAvailabilityGB,
  MetricName.EBSVolumeTypeCapacityUtilization,
];

export const connectedStatusMetricNames = [MetricName.ConnectedStatus];
