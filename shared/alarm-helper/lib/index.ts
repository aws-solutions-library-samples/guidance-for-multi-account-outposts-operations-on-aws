/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { ResourceCategory } from '@amzn/ee-types';
import { CloudWatchClient, DescribeAlarmsCommand, PutMetricAlarmCommand } from '@aws-sdk/client-cloudwatch';

export interface AlarmHelperProps {
  namespace: string;
  outpostId: string;
  cloudWatchClient?: CloudWatchClient;
}

const softlimitPrefix = 'softlimit' as const;
const hardlimitPrefix = 'hardlimit' as const;

export class AlarmHelper {
  private namespace: string;
  private outpostId: string;
  private cw: CloudWatchClient;

  constructor(props: AlarmHelperProps) {
    this.namespace = props.namespace;
    this.outpostId = props.outpostId;
    this.cw = props.cloudWatchClient ?? new CloudWatchClient({});
  }

  async updateAlarmThresholds({ alarmNameParts, soft, hard }: AlarmPutData) {
    const { softAlarm, hardAlarm } = await this.describeAlarm(alarmNameParts);

    await Promise.all([
      this.cw.send(
        new PutMetricAlarmCommand({
          AlarmName: softAlarm.AlarmName,
          EvaluationPeriods: softAlarm.EvaluationPeriods,
          ComparisonOperator: softAlarm.ComparisonOperator,
          ...softAlarm,
          Threshold: soft,
        }),
      ),
      this.cw.send(
        new PutMetricAlarmCommand({
          AlarmName: hardAlarm.AlarmName,
          EvaluationPeriods: hardAlarm.EvaluationPeriods,
          ComparisonOperator: hardAlarm.ComparisonOperator,
          ...hardAlarm,
          Threshold: hard,
        }),
      ),
    ]);
  }

  async describeAlarm(alarmNameParts: AlarmNameParts) {
    const [softAlarm, hardAlarm] = (
      await Promise.all(
        this.alarmNameFromParts(alarmNameParts).map((AlarmNamePrefix: string) =>
          this.cw.send(new DescribeAlarmsCommand({ AlarmNamePrefix })),
        ),
      )
    ).map((res) => res.MetricAlarms![0]);
    return { softAlarm, hardAlarm };
  }

  alarmNameFromParts({ account, metricNS, metricName, resourcesType }: AlarmNameParts) {
    account = account === 'Outpost' ? '' : account;
    resourcesType = resourcesType === 'S3' ? '' : resourcesType;

    return [softlimitPrefix, hardlimitPrefix].map((alarmNS) =>
      getAlarmName(this.namespace, alarmNS, metricNS, metricName, this.outpostId, resourcesType, account),
    ) as [string, string];
  }
}

export type AlarmNameParts = {
  account: string;
  metricNS: MetricNS;
  metricName: MetricName;
  resourcesType: string;
};

export type AlarmMeta = [
  account: string,
  metricNS: MetricNS,
  metricName: MetricName,
  resourceCategory: ResourceCategory,
  resourcesType: string,
];

export type AlarmPutData = { alarmNameParts: AlarmNameParts; soft: number; hard: number };

export type AlarmNS = 'softlimit' | 'hardlimit';

export type MetricNS = 'AWS/Outposts' | 'AWS/S3Outposts';

export type MetricName = 'UsedInstanceType_Count' | 'AccountUsedBytes' | 'EBSVolumeTypeCapacityUtilizationGB';

export type MetricDimensions = [outpostId: string, ...others: string[]];

type ElementType<A> = A extends readonly (infer T)[] ? T : never;
type TupleOfArrays = readonly unknown[][];
type ElementTypeTuple<Inputs, R extends readonly unknown[] = []> = Inputs extends readonly [infer F, ...infer M]
  ? ElementTypeTuple<M, [...R, ElementType<F>]>
  : R;
type CartesianProduct<Inputs extends TupleOfArrays> = ElementTypeTuple<Inputs>[];

// compute n-tuple cartesian
export function cartesian<Inputs extends TupleOfArrays>(...arrays: Inputs): CartesianProduct<Inputs> {
  return arrays.reduce(
    (Cart: unknown[][], B) => Cart.flatMap((A) => B.map((e) => [...A, e])),
    [[]],
  ) as CartesianProduct<Inputs>;
}

export const getAlarmName = (
  solutionNS: string,
  alarmNS: AlarmNS,
  metricNS: MetricNS,
  metricName: MetricName,
  ...dimensions: MetricDimensions
) => [solutionNS, alarmNS, metricNS, metricName, ...dimensions].filter(Boolean).join('-');
