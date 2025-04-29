/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ConsoleHandler } from 'https://deno.land/std@0.160.0/log/handlers.ts';
import { Dimension } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { sumDefined } from '../utils/array.ts';
import { getMetricDataCommandInput } from './metric-data-queries.ts';
import { instanceTypeDimensions, outpostDimensions, volumeTypeDimensions } from '../utils/dimensions.ts';
import { getMetricValueCurried } from '../utils/metrics.ts';
import { retrieveMetricValues } from '../utils/cloudwatch-client.ts';

const getOutpostResourcesAvailable = async () => {
  const getRetrievedMetricValueCurried = getMetricValueCurried(await retrieveMetricValues(getMetricDataCommandInput));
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
  return {
    ec2InstanceTypesAvailable,
    s3BytesAvailable,
    ebsVolumeTypesAvailable,
  };
};

export const callGetOutpostResourcesAvailable = async () => {
  const consoleHandlerInfo = new ConsoleHandler('INFO');
  consoleHandlerInfo.log('Retrieving CloudWatch Metrics');
  const outpostResourcesAvailable = await getOutpostResourcesAvailable();
  consoleHandlerInfo.log('Outpost resources available');
  consoleHandlerInfo.log(JSON.stringify(outpostResourcesAvailable, null, '\t'));
};
