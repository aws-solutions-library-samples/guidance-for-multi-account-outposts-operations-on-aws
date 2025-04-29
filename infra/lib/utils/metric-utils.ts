/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { DimensionsMap, GRID_WIDTH } from 'aws-cdk-lib/aws-cloudwatch';

export const threeQuarterWidth = (GRID_WIDTH * 3) / 4;
export const oneThirdWidth = GRID_WIDTH / 3;
export const singleRowHeight = 6;
export const oneThirdWidthSingleRowHeight = {
  width: oneThirdWidth,
  height: singleRowHeight,
};
export const maximumWidthSingleRowHeight = {
  width: GRID_WIDTH,
  height: singleRowHeight,
};

/**
 * @description Returns a copy of dimensionsMap with the Dimension ordering used by AWS CloudWatch Metrics.
 *
 * The Dimension ordering is
 * 1. Account
 * 2. OutpostId
 * 3. All other Dimensions, including AccountId (used by AccountUsedBytes and different to Account)
 *
 * The ordering was determined using a dashboard on a physical Outpost instance, for the following Metrics
 * - EBSVolumeTypeCapacityAvailabilityGB
 * - EBSVolumeTypeCapacityUtilizationGB
 * - EBSVolumeTypeCapacityAvailability
 * - EBSVolumeTypeCapacityUtilization
 * - AvailableInstanceType_Count
 * - UsedInstanceType_Count
 * - InstanceTypeCapacityAvailability
 * - InstanceFamilyCapacityAvailability
 * - InstanceFamilyCapacityUtilization
 * - ConnectedStatus
 * - OutpostFreeBytes
 * - OutpostTotalBytes
 * - AccountUsedBytes
 *
 * @param dimensionsMap to be reordered
 * @returns copy of dimensionsMap with Dimensions using the same ordering as AWS CloudWatch Metrics
 */
export const reorderDimensionsMap = (dimensionsMap: DimensionsMap) => {
  const { Account, OutpostId, ...remainingProperties } = dimensionsMap;
  return {
    ...(Account && { Account }),
    ...(OutpostId && { OutpostId }),
    ...remainingProperties,
  };
};
