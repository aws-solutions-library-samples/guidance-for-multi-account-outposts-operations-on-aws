/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CloudWatchClient } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/CloudWatchClient.ts';
import {
  PutMetricDataCommand,
  PutMetricDataCommandInput as PutMetricDataCommandInputBasic,
  PutMetricDataCommandOutput,
} from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/commands/PutMetricDataCommand.ts';
import { MetricDatum as MetricDatumBasic } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { Dimension } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { MetricConfig, MetricsConfig } from '../config/metrics-config.ts';
import {
  accountS3MetricNames,
  ebsInterdependentMetricNames,
  ebsMetricNames,
  ec2FamilyMetricNames,
  ec2MetricNames,
  ec2UsedInstanceTypeMetricNames,
  MetricName,
  MetricNamespace,
  MetricUnit,
  outpostS3MetricNames,
} from '../config/types/metrics-types.ts';
import { randBetween } from './math.ts';
import {
  outpostByInstanceType,
  outpostByAccountByInstanceType,
  outpostByAccountId,
  outpostByVolumeType,
  outpost,
  outpostByInstanceFamily,
} from './outpost-config.ts';
import { filterDefined, sum } from './array.ts';
import { getAccount, equalDimensions, instanceTypesToInstanceFamilies, reorderDimensions } from './dimensions.ts';

type MetricDatum = MetricDatumBasic & {
  IsAggregate: boolean;
  IsInterdependent: boolean;
  addRandomDelta: ((previous?: number) => number) | undefined;
  Maximum: number | undefined;
};

type Sums = {
  values: number;
  maxima: number;
};

// Adds an addRandomDelta function to the PutMetricDataCommandInput type
type PutMetricDataCommandInput = {
  Namespace: string;
  MetricData: MetricDatum[];
};

/**
 * @param metricConfig defining constraints on the returned value and random delta
 * @returns previous plus random delta, constrained to be at most/least the maximum/minimum defined in metricConfig */
const addRandomDeltaCurried = (metricConfig: MetricConfig) => (previous?: number) => {
  const current =
    (previous || metricConfig.minimum) +
    randBetween([metricConfig.minimumDelta, metricConfig.maximumDelta], metricConfig.isInteger);
  if (current > metricConfig.maximum) return metricConfig.maximum;
  if (current < metricConfig.minimum) return metricConfig.minimum;
  return current;
};

const putMetricCurried =
  (client: CloudWatchClient) =>
  (putMetricDataCommandInput: PutMetricDataCommandInputBasic): Promise<PutMetricDataCommandOutput> =>
    client.send(new PutMetricDataCommand(putMetricDataCommandInput));

export const putMetrics = (
  region: string,
  putMetricDataCommandInputs: readonly PutMetricDataCommandInputBasic[],
): Promise<PutMetricDataCommandOutput[]> => {
  const client = new CloudWatchClient({ region });
  return Promise.all(putMetricDataCommandInputs.map(putMetricCurried(client)));
};

const isAggregateMetric = (metricName: MetricName, dimensions: Dimension[]): boolean =>
  [
    MetricName.OutpostTotalBytes,
    MetricName.OutpostFreeBytes,
    MetricName.AvailableInstanceType_Count,
    MetricName.InstanceTypeCapacityAvailability,
    MetricName.InstanceFamilyCapacityAvailability,
    MetricName.InstanceFamilyCapacityUtilization,
  ].includes(metricName) ||
  (metricName === MetricName.UsedInstanceType_Count && !getAccount(dimensions));

const computeAggregateMetrics = (
  putMetricDataCommandInputs: PutMetricDataCommandInput[],
): PutMetricDataCommandInput[] =>
  putMetricDataCommandInputs.map((putMetricDataCommandInput) => ({
    ...putMetricDataCommandInput,
    MetricData: putMetricDataCommandInput.MetricData?.map((metricDatum: MetricDatum) => ({
      ...metricDatum,
      Value: metricDatum.IsAggregate
        ? getAggregateMetricValue(putMetricDataCommandInput.Namespace, metricDatum, putMetricDataCommandInputs)
        : metricDatum.Value,
    })),
  }));

const isInterdependentMetric = (metricName: MetricName) => ebsInterdependentMetricNames.includes(metricName);

const computeInterdependentMetrics = (
  putMetricDataCommandInputs: PutMetricDataCommandInput[],
): PutMetricDataCommandInput[] =>
  putMetricDataCommandInputs.map((putMetricDataCommandInput) => ({
    ...putMetricDataCommandInput,
    MetricData: putMetricDataCommandInput.MetricData?.map((metricDatum: MetricDatum) => ({
      ...metricDatum,
      Value: metricDatum.IsInterdependent
        ? getInterdependentMetricValue(putMetricDataCommandInput.Namespace, metricDatum, putMetricDataCommandInputs)
        : metricDatum.Value,
    })),
  }));

const computeNonAggregateMetrics = (
  putMetricDataCommandInputs: PutMetricDataCommandInput[],
  i: number,
  putMetricDataCommandInputsArray: PutMetricDataCommandInput[][],
): PutMetricDataCommandInput[] =>
  (putMetricDataCommandInputsArray[i] = putMetricDataCommandInputs.map((putMetricDataCommandInput, j: number) => ({
    ...putMetricDataCommandInput,
    MetricData: putMetricDataCommandInput.MetricData?.map((metricDatum: MetricDatum, k: number) => ({
      ...metricDatum,
      // If the metric is non-aggregate and non-interdependent then set all but initial Value to previous plus delta
      // Such metrics are set after all non-aggregate and non-interdependent metrics have been calculated since they
      // are computed from them
      Value:
        !metricDatum.IsAggregate && !metricDatum.IsAggregate && i === 0
          ? metricDatum.Value
          : metricDatum.addRandomDelta &&
            metricDatum.addRandomDelta(putMetricDataCommandInputsArray[i - 1][j].MetricData[k].Value),
    })),
  })));

const createPutMetricDataCommandInputsCurried =
  (metricsConfig: MetricsConfig) =>
  (Timestamp: Date, TimestampIndex: number): PutMetricDataCommandInput[] =>
    metricsConfig.metrics.map((metricConfig: MetricConfig) => ({
      Namespace: metricConfig.namespace,
      MetricData: metricConfig.dimensionValues.map((Dimensions) => {
        const IsAggregate = isAggregateMetric(metricConfig.metricName, Dimensions);
        const IsInterdependent = isInterdependentMetric(metricConfig.metricName);
        const IsAggregateOrInterdependent = IsAggregate || IsInterdependent;
        return {
          MetricName: metricConfig.metricName,
          IsAggregate,
          IsInterdependent,
          Value:
            // Aggregate and interdependent metrics use values from other metrics so are not set
            // Only set Value for the first timestamp; subsequent values are set to previous plus delta
            !IsAggregateOrInterdependent && TimestampIndex === 0
              ? randBetween([metricConfig.minimum, metricConfig.maximum], metricConfig.isInteger)
              : undefined,
          Timestamp,
          Dimensions,
          Unit: metricConfig.unit,
          addRandomDelta: IsAggregateOrInterdependent ? undefined : addRandomDeltaCurried(metricConfig),
          Maximum: IsAggregateOrInterdependent ? undefined : metricConfig.maximum,
        };
      }),
    }));

const reorderPutMetricDataCommandInputsDimensions = (putMetricDataCommandInputs: PutMetricDataCommandInputBasic[]) =>
  putMetricDataCommandInputs.map((putMetricDataCommandInput: PutMetricDataCommandInputBasic) => ({
    ...putMetricDataCommandInput,
    MetricData: putMetricDataCommandInput.MetricData?.map((metricDatum: MetricDatumBasic) => ({
      ...metricDatum,
      Dimensions: metricDatum.Dimensions && reorderDimensions(metricDatum.Dimensions),
    })),
  }));

export const getPutMetricDataCommandInputs = (
  dates: Date[],
  metricsConfig: MetricsConfig,
): PutMetricDataCommandInputBasic[] =>
  dates
    .map(createPutMetricDataCommandInputsCurried(metricsConfig))
    .map(computeNonAggregateMetrics)
    .map(computeInterdependentMetrics)
    .map(computeAggregateMetrics)
    .flatMap(reorderPutMetricDataCommandInputsDimensions);

export const toBytes = (terabytes: number) => terabytes * 1000000000000;

export const getTotalMetrics = (putMetricDataCommandInputs: PutMetricDataCommandInputBasic[]) =>
  putMetricDataCommandInputs.flatMap((putMetricDataCommandInputs) => putMetricDataCommandInputs.MetricData).length;

export const isPercent = (metricName: MetricName) =>
  [
    MetricName.InstanceTypeCapacityAvailability,
    MetricName.InstanceFamilyCapacityAvailability,
    MetricName.EBSVolumeTypeCapacityAvailability,
  ].includes(metricName);

export const isInteger = (metricName: MetricName) => !isPercent(metricName);

export const isBytes = (metricName: MetricName) =>
  [MetricName.OutpostTotalBytes, MetricName.OutpostFreeBytes, MetricName.AccountUsedBytes].includes(metricName);

export const isGigabytes = (metricName: MetricName): boolean =>
  [MetricName.EBSVolumeTypeCapacityAvailabilityGB, MetricName.EBSVolumeTypeCapacityUtilizationGB].includes(metricName);

export const getUnit = (metricName: MetricName): MetricUnit => {
  if (isPercent(metricName)) return MetricUnit.Percent;
  if (isBytes(metricName)) return MetricUnit.Bytes;
  if (isGigabytes(metricName)) return MetricUnit.Gigabytes;
  return MetricUnit.Count;
};

export const getMaximum = (metricName: MetricName): number => {
  switch (getUnit(metricName)) {
    case MetricUnit.Percent:
      return 100;
    case MetricUnit.Bytes:
      return toBytes(100);
    case MetricUnit.Gigabytes:
      return 100;
    case MetricUnit.Count:
      return metricName === 'ConnectedStatus' ? 1 : 10;
    default:
      return 10;
  }
};

export const getMaximumDelta = (metricName: MetricName): number => getMaximum(metricName) * 0.25;

export const getMinimumDelta = (metricName: MetricName): number => getMaximum(metricName) * -0.2;

export const getMetricNamespace = (metricName: MetricName): MetricNamespace =>
  [...outpostS3MetricNames, ...accountS3MetricNames].includes(metricName)
    ? MetricNamespace.S3Outposts
    : MetricNamespace.Outposts;

export const getDimensionValues = (metricName: MetricName, isEc2UsedInstanceTypeMetricNames: boolean) => {
  if ([...ec2MetricNames, ...ec2UsedInstanceTypeMetricNames].includes(metricName))
    return ec2UsedInstanceTypeMetricNames.includes(metricName) && isEc2UsedInstanceTypeMetricNames
      ? outpostByAccountByInstanceType
      : outpostByInstanceType;
  if (accountS3MetricNames.includes(metricName)) return outpostByAccountId;
  if ([...ebsMetricNames, ...ebsInterdependentMetricNames].includes(metricName)) return outpostByVolumeType;
  if (ec2FamilyMetricNames.includes(metricName)) return outpostByInstanceFamily;
  return outpost;
};

export const getMetricConfigs = (
  isEc2UsedInstanceTypeMetricNames: boolean,
  metricNames: MetricName[],
): MetricConfig[] =>
  metricNames.map((metricName: MetricName) => ({
    metricName,
    unit: getUnit(metricName),
    namespace: getMetricNamespace(metricName),
    dimensionValues: getDimensionValues(metricName, isEc2UsedInstanceTypeMetricNames),
    minimum: 0,
    maximum: getMaximum(metricName),
    minimumDelta: getMaximumDelta(metricName),
    maximumDelta: getMinimumDelta(metricName),
    isInteger: isInteger(metricName),
  }));

const getAllMetricData = (putMetricDataCommandInputs: PutMetricDataCommandInput[]): MetricDatum[] =>
  putMetricDataCommandInputs.flatMap((putMetricDataCommandInput) => putMetricDataCommandInput.MetricData);

const getAvailable = (sums: Sums): number => sums.maxima - sums.values;
const getAvailablePercent = (sums: Sums): number | undefined =>
  sums.maxima === 0 ? undefined : (100 * getAvailable(sums)) / sums.maxima;
const getUtilizedPercent = (sums: Sums): number | undefined => {
  const availablePercent = getAvailablePercent(sums);
  return availablePercent && 100 - availablePercent;
};

const instanceTypesToInstanceFamiliesDimensions = (
  putMetricDataCommandInputs: PutMetricDataCommandInput[],
): PutMetricDataCommandInput[] =>
  putMetricDataCommandInputs.map((putMetricDataCommandInput: PutMetricDataCommandInput) => ({
    ...putMetricDataCommandInput,
    MetricData: putMetricDataCommandInput.MetricData.map((metricDatum: MetricDatum) => ({
      ...metricDatum,
      Dimensions: instanceTypesToInstanceFamilies(metricDatum.Dimensions),
    })),
  }));

const getSumsCurried =
  (namespace: string, metricDatum: MetricDatum, putMetricDataCommandInputs: PutMetricDataCommandInput[]) =>
  (sumMetricName: string, dimensionNames: string[]): Sums => {
    const metricsWithSameNamespace = getAllMetricData(
      putMetricDataCommandInputs.filter((a) => a.Namespace === namespace),
    );
    const metricsWithDimensionNames = metricsWithSameNamespace.filter((a) =>
      equalDimensions(dimensionNames, a.Dimensions, metricDatum.Dimensions),
    );
    const metricsToSum = metricsWithDimensionNames.filter((a) => a.MetricName === sumMetricName);
    return {
      values: sum(filterDefined(metricsToSum.map((a) => a.Value))),
      maxima: sum(filterDefined(metricsToSum.map((a) => a.Maximum))),
    };
  };

const getAggregateMetricValue = (
  namespace: string,
  metricDatum: MetricDatum,
  putMetricDataCommandInput: PutMetricDataCommandInput[],
): number | undefined => {
  const getSums = getSumsCurried(namespace, metricDatum, putMetricDataCommandInput);
  if (metricDatum.MetricName === 'OutpostTotalBytes') return getSums('AccountUsedBytes', ['OutpostId']).maxima;
  if (metricDatum.MetricName === 'OutpostFreeBytes') return getAvailable(getSums('AccountUsedBytes', ['OutpostId']));
  if (metricDatum.MetricName === 'UsedInstanceType_Count')
    return getSums('UsedInstanceType_Count', ['OutpostId', 'InstanceType']).values;
  if (metricDatum.MetricName === 'AvailableInstanceType_Count')
    return getAvailable(getSums('UsedInstanceType_Count', ['OutpostId', 'InstanceType']));
  if (metricDatum.MetricName === 'InstanceTypeCapacityAvailability')
    return getAvailablePercent(getSums('UsedInstanceType_Count', ['OutpostId', 'InstanceType']));
  const instanceFamilySums = getSumsCurried(
    namespace,
    metricDatum,
    instanceTypesToInstanceFamiliesDimensions(putMetricDataCommandInput),
  )('UsedInstanceType_Count', ['OutpostId', 'InstanceFamily']);
  if (metricDatum.MetricName === 'InstanceFamilyCapacityAvailability') return getAvailablePercent(instanceFamilySums);
  if (metricDatum.MetricName === 'InstanceFamilyCapacityUtilization') return getUtilizedPercent(instanceFamilySums);
};

const getInterdependentMetricValue = (
  namespace: string,
  metricDatum: MetricDatum,
  putMetricDataCommandInput: PutMetricDataCommandInput[],
): number | undefined => {
  const sums = getSumsCurried(
    namespace,
    metricDatum,
    putMetricDataCommandInput,
  )('EBSVolumeTypeCapacityUtilizationGB', ['OutpostId', 'VolumeType']);
  switch (metricDatum.MetricName) {
    case 'EBSVolumeTypeCapacityAvailabilityGB':
      return getAvailable(sums);
    case 'EBSVolumeTypeCapacityAvailability':
      return getAvailablePercent(sums);
    case 'EBSVolumeTypeCapacityUtilization':
      return getUtilizedPercent(sums);
  }
};
