/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Dimension } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { extractBeforePeriod } from './string.ts';
import { filterDefined } from './array.ts';

const getDimensionCurried =
  (dimensionName: string) =>
  (dimensions: Dimension[] | undefined): Dimension | undefined =>
    dimensions && dimensions.find((dimension: Dimension) => dimension.Name === dimensionName);
const getDimensionValueCurried = (dimensionName: string) => (dimensions: Dimension[] | undefined) =>
  getDimensionCurried(dimensionName)(dimensions)?.Value;

export const getAccount = getDimensionValueCurried('Account');
export const getAccountDimension = getDimensionCurried('Account');
export const getOutpostIdDimension = getDimensionCurried('OutpostId');

export const equalDimensions = (dimensionNames: string[], as: Dimension[] | undefined, bs: Dimension[] | undefined) =>
  dimensionNames.every((dimensionName: string) => {
    const getDimension = getDimensionValueCurried(dimensionName);
    return getDimension(as) === getDimension(bs);
  });

export const instanceTypesToInstanceFamilies = (dimensions: Dimension[] | undefined): Dimension[] | undefined =>
  dimensions &&
  dimensions.map((dimension: Dimension) =>
    dimension.Name === 'InstanceType'
      ? {
          Name: 'InstanceFamily',
          Value: dimension.Value && extractBeforePeriod(dimension.Value)?.toUpperCase(),
        }
      : dimension,
  );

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
export const reorderDimensions = (dimensions: Dimension[]): Dimension[] => {
  const Account = getAccountDimension(dimensions);
  const OutpostId = getOutpostIdDimension(dimensions);
  const remainingProperties = dimensions.filter(
    (dimension) => !(dimension.Name && ['Account', 'OutpostId'].includes(dimension.Name)),
  );
  return filterDefined([Account, OutpostId, ...remainingProperties]);
};
