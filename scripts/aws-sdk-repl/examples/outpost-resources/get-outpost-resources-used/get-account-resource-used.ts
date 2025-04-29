/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ConsoleHandler } from 'https://deno.land/std@0.160.0/log/handlers.ts';
import { Dimension } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { filterDefined } from '../utils/array.ts';
import { getMetricDataCommandInput } from './metric-data-queries.ts';
import {
  getDimensionValueCurried,
  instanceTypeDimensions,
  outpostAccountDimensions,
  outpostDimensions,
  outpostInstanceTypeDimensions,
  outpostVolumeTypeDimensions,
} from '../utils/dimensions.ts';
import type { AccountResourceUsed, ResourceUsed } from './types/account-resource-used.ts';
import { getMetricValueCurried } from '../utils/metrics.ts';
import { retrieveMetricValues } from '../utils/cloudwatch-client.ts';

const getAccountResourceUsed = async (): Promise<AccountResourceUsed[]> => {
  const getRetrievedMetricValueCurried = getMetricValueCurried(await retrieveMetricValues(getMetricDataCommandInput));
  const getResourceUsedCurried = (
    dimensionsArray: Dimension[][],
    metricName: string,
    resourceCategory: string,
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
          };
        }
      }),
    );

  const outpostFreeBytes = getRetrievedMetricValueCurried(outpostDimensions)('OutpostFreeBytes');
  const outpostTotalBytes = getRetrievedMetricValueCurried(outpostDimensions)('OutpostTotalBytes');
  const outpostUsedBytes = outpostTotalBytes! - outpostFreeBytes!;
  const outpostS3ResourcesUsed = [{ used: outpostUsedBytes, resourceCategory: 'S3', resourceType: 'S3' }];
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
    }),
  );
  return [outpostResult, ...accountResults];
};

export const callGetAccountResourceUsed = async () => {
  const consoleHandlerInfo = new ConsoleHandler('INFO');
  consoleHandlerInfo.log('Retrieving CloudWatch Metrics');
  const accountResourceUsed = await getAccountResourceUsed();
  consoleHandlerInfo.log('Account resource used');
  consoleHandlerInfo.log(JSON.stringify(accountResourceUsed, null, ' '));
};
