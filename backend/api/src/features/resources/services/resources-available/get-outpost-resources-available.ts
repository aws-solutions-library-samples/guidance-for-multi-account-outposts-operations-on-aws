/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { OutpostResourcesAvailableOutput } from '@amzn/ee-types';
import type { Dimension } from '@aws-sdk/client-cloudwatch';

import { sumDefined } from '../../utils/array';
import { retrieveMetricValues } from '../../utils/cloudwatch-client';
import { getDimensions } from '../../utils/dimensions';
import { getMetricValueCurried } from '../../utils/metrics';
import { getMetricDataCommandInput } from './metric-data-queries';

export const getOutpostResourcesAvailable = async (
  outpostIds: string[],
  accountIds: string[],
  volumeTypes: string[],
  instanceTypes: string[],
): Promise<OutpostResourcesAvailableOutput> => {
  const {
    outpostDimensions,
    instanceTypeDimensions,
    outpostAccountDimensions,
    outpostAccountInstanceTypeDimensions,
    outpostInstanceTypeDimensions,
    outpostVolumeTypeDimensions,
    volumeTypeDimensions,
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
  const getRetrievedMetricCurried =
    (usedMetricName: string, availableMetricName: string) => (dimension: Dimension) => ({
      [dimension.Value!]: sumDefined(
        [usedMetricName, availableMetricName].map(getRetrievedMetricValueCurried([...outpostDimensions, dimension])),
      ),
    });
  const getRetrievedMetrics = (dimensions: Dimension[], usedMetricName: string, availableMetricName: string) =>
    dimensions.map(getRetrievedMetricCurried(usedMetricName, availableMetricName));
  const s3BytesAvailable = getRetrievedMetricValueCurried(outpostDimensions)('OutpostTotalBytes');
  const ec2InstanceTypesAvailable = getRetrievedMetrics(
    instanceTypeDimensions,
    'UsedInstanceType_Count',
    'AvailableInstanceType_Count',
  );
  const ebsVolumeTypesAvailable = getRetrievedMetrics(
    volumeTypeDimensions,
    'EBSVolumeTypeCapacityUtilizationGB',
    'EBSVolumeTypeCapacityAvailabilityGB',
  );
  const ec2InstanceTypesObject = ec2InstanceTypesAvailable.reduce((previous, current) => ({ ...previous, ...current }));
  const ebsVolumeTypesObject = ebsVolumeTypesAvailable.reduce((previous, current) => ({ ...previous, ...current }));

  return {
    ...ec2InstanceTypesObject,
    S3: s3BytesAvailable || 0,
    ...ebsVolumeTypesObject,
  };
};
