/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Dimension } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { outpostIds, accountIds, volumeTypes, instanceTypes } from '../config/config.ts';

const dimensionToId = (dimension: Dimension) => `${dimension.Name}${dimension.Value}`;
export const toId = (metricName: string, dimensions?: Dimension[]) => {
  return `${metricName}${dimensions?.map(dimensionToId).join('_')}`.replaceAll(/[\.| |-]/g, '_').toLowerCase();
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

export const volumeTypeDimensions = volumeTypes.map(toDimensionCurried('VolumeType'));
export const instanceTypeDimensions = instanceTypes.map(toDimensionCurried('InstanceType'));
export const outpostDimensions = outpostIds.map(toDimensionCurried('OutpostId'));
export const accountDimensions = accountIds.map(toDimensionCurried('Account'));
const toOutpostDimensionPairs = (dimensions: Dimension[]) =>
  outpostDimensions.flatMap((outpostDimension) => {
    return dimensions.map((dimension) => {
      return [outpostDimension, dimension];
    });
  });
export const outpostAccountDimensions = toOutpostDimensionPairs(accountDimensions);
export const outpostInstanceTypeDimensions = toOutpostDimensionPairs(instanceTypeDimensions);
export const outpostVolumeTypeDimensions = toOutpostDimensionPairs(volumeTypeDimensions);
export const outpostAccountInstanceTypeDimensions = outpostAccountDimensions.flatMap((outpostAccountDimension) => {
  return instanceTypeDimensions.map((instanceTypeDimension) => {
    return [...outpostAccountDimension, instanceTypeDimension];
  });
});
