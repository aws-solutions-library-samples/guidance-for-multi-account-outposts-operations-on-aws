/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { Dimension } from '@aws-sdk/client-cloudwatch';

const dimensionToId = (dimension: Dimension) => `${dimension.Name}${dimension.Value}`;
export const toId = (metricName: string, dimensions?: Dimension[]) => {
  dimensions =
    dimensions && metricName === 'AccountUsedBytes'
      ? dimensions.map(({ Name, Value }) => ({ Name: Name === 'Account' ? 'AccountId' : Name, Value }))
      : dimensions;
  return `${metricName}${dimensions?.map(dimensionToId).join('_')}`.replaceAll(/[.| |-]/g, '_').toLowerCase();
};
const getDimensionCurried =
  (dimensionName: string) =>
  (dimensions: Dimension[] | undefined): Dimension | undefined =>
    dimensions && dimensions.find((dimension: Dimension) => dimension.Name === dimensionName);
export const getDimensionValueCurried = (dimensionName: string) => (dimensions: Dimension[] | undefined) =>
  getDimensionCurried(dimensionName)(dimensions)?.Value;
export const toDimensionCurried =
  (Name: string) =>
  (Value: string): Dimension => ({ Name, Value });

export const toDimensions = (name: string) => (values: string[]) => values.map(toDimensionCurried(name));
const toVolumeTypeDimensions = toDimensions('VolumeType');
const toInstanceTypeDimensions = toDimensions('InstanceType');
const toOutpostDimensions = toDimensions('OutpostId');
const toAccountDimensions = toDimensions('Account');
const toOutpostDimensionPairsCurried = (outpostDimensions: Dimension[]) => (dimensions: Dimension[]) =>
  outpostDimensions.flatMap((outpostDimension) => dimensions.map((dimension) => [outpostDimension, dimension]));
export const getDimensions = (
  outpostIds: string[],
  accountIds: string[],
  volumeTypes: string[],
  instanceTypes: string[],
) => {
  const outpostDimensions = toOutpostDimensions(outpostIds);
  const accountDimensions = toAccountDimensions(accountIds);
  const instanceTypeDimensions = toInstanceTypeDimensions(instanceTypes);
  const volumeTypeDimensions = toVolumeTypeDimensions(volumeTypes);
  const toOutpostDimensionPairs = toOutpostDimensionPairsCurried(outpostDimensions);
  const outpostAccountDimensions = toOutpostDimensionPairs(accountDimensions);
  const outpostInstanceTypeDimensions = toOutpostDimensionPairs(instanceTypeDimensions);
  const outpostVolumeTypeDimensions = toOutpostDimensionPairs(volumeTypeDimensions);
  const outpostAccountInstanceTypeDimensions = outpostAccountDimensions.flatMap((outpostAccountDimension) =>
    instanceTypeDimensions.map((instanceTypeDimension) => [...outpostAccountDimension, instanceTypeDimension]),
  );
  return {
    outpostDimensions,
    accountDimensions,
    instanceTypeDimensions,
    volumeTypeDimensions,
    toOutpostDimensionPairs,
    outpostAccountDimensions,
    outpostInstanceTypeDimensions,
    outpostVolumeTypeDimensions,
    outpostAccountInstanceTypeDimensions,
  };
};
