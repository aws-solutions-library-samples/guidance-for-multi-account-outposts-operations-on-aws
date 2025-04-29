/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { AccountResourceUsed, ResourceCategory, ResourceUsed } from '@amzn/ee-types';
import type { Dimension } from '@aws-sdk/client-cloudwatch';

import { filterDefined } from '../../utils/array';
import { retrieveMetricValues } from '../../utils/cloudwatch-client';
import { getDimensions, getDimensionValueCurried } from '../../utils/dimensions';
import { getMetricValueCurried } from '../../utils/metrics';
import { getMetricDataCommandInput } from './metric-data-queries';

export const getAccountResourceUsed = async (
  outpostIds: string[],
  accountIds: string[],
  volumeTypes: string[],
  instanceTypes: string[],
): Promise<AccountResourceUsed[]> => {
  const {
    outpostDimensions,
    instanceTypeDimensions,
    outpostAccountDimensions,
    outpostAccountInstanceTypeDimensions,
    outpostInstanceTypeDimensions,
    outpostVolumeTypeDimensions,
  } = getDimensions(outpostIds, accountIds, volumeTypes, instanceTypes);

  const getRetrievedMetricValueCurried = getMetricValueCurried(
    await retrieveMetricValues(
      getMetricDataCommandInput({
        outpostDimensions,
        outpostAccountDimensions,
        outpostAccountInstanceTypeDimensions,
        outpostInstanceTypeDimensions,
        outpostVolumeTypeDimensions,
      }),
    ),
  );
  const getResourceUsedCurried = (
    dimensionsArray: Dimension[][],
    metricName: string,
    resourceCategory: ResourceCategory,
    dimensionName?: string | undefined,
  ): ResourceUsed[] =>
    filterDefined(
      dimensionsArray.map((dimensions) => {
        const used = getRetrievedMetricValueCurried(dimensions)(metricName);
        const resourceType = dimensionName ? getDimensionValueCurried(dimensionName)(dimensions) : resourceCategory;
        if (used !== undefined && resourceType !== undefined) {
          return {
            used,
            resourceCategory,
            resourceType,
          } as ResourceUsed;
        }
        return undefined;
      }),
    );

  const outpostFreeBytes = getRetrievedMetricValueCurried(outpostDimensions)('OutpostFreeBytes');
  const outpostTotalBytes = getRetrievedMetricValueCurried(outpostDimensions)('OutpostTotalBytes');
  const outpostUsedBytes = outpostTotalBytes! - outpostFreeBytes!;
  const outpostS3ResourcesUsed: ResourceUsed[] = [
    { used: outpostUsedBytes, resourceCategory: 'S3', resourceType: 'S3' },
  ];
  const outpostEc2ResourcesUsed = getResourceUsedCurried(
    outpostInstanceTypeDimensions,
    'UsedInstanceType_Count',
    'EC2',
    'InstanceType',
  );
  const outpostEbsResourcesUsed = getResourceUsedCurried(
    outpostVolumeTypeDimensions,
    'EBSVolumeTypeCapacityUtilizationGB',
    'EBS',
    'VolumeType',
  );
  const outpostResult: AccountResourceUsed = {
    id: 'Outpost',
    resourcesUsed: [...outpostEc2ResourcesUsed, ...outpostS3ResourcesUsed, ...outpostEbsResourcesUsed],
  };

  const accountResults = filterDefined(
    outpostAccountDimensions.map((outpostAccountDimension) => {
      const id = getDimensionValueCurried('Account')(outpostAccountDimension);
      if (id) {
        const outpostAccountInstanceTypeDimensions = instanceTypeDimensions.map((instanceTypeDimension) => [
          ...outpostAccountDimension,
          instanceTypeDimension,
        ]);
        const ec2Used = getResourceUsedCurried(
          outpostAccountInstanceTypeDimensions,
          'UsedInstanceType_Count',
          'EC2',
          'InstanceType',
        );
        const s3Used = getResourceUsedCurried([outpostAccountDimension], 'AccountUsedBytes', 'S3');

        return {
          id,
          resourcesUsed: [...ec2Used, ...s3Used],
        };
      }
      return undefined;
    }),
  );
  return [outpostResult, ...accountResults];
};
