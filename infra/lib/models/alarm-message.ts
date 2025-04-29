/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { ResourceCategory } from '@amzn/ee-types';
import { ComparisonOperator, StandardUnit, StateValue, Statistic } from '@aws-sdk/client-cloudwatch';

// The Dimension type defined in '@aws-sdk/client-cloudwatch' uses upper case keys, where in the actual data are lower case.
export interface Dimension {
  /**
   * <p>The name of the dimension. Dimension names must contain only ASCII characters, must include
   * 			at least one non-whitespace character, and cannot start with a colon (<code>:</code>).</p>
   */
  name: string | undefined;
  /**
   * <p>The value of the dimension. Dimension values must contain only ASCII characters and must include
   * 			at least one non-whitespace character.</p>
   */
  value: string | undefined;
}

// Based on https://github.com/aws/aws-sdk-js/issues/1735#issuecomment-333719844
export interface Metric {
  /**
   * <p>The namespace of the metric.</p>
   */
  Namespace?: string;
  /**
   * <p>The name of the metric. This is a required field.</p>
   */
  MetricName: string;
  /**
   * <p>The dimensions for the metric.</p>
   */
  Dimensions?: Dimension[];
  Statistic?: Statistic;
  StatisticType?: string;
  Period?: number;
  Unit?: StandardUnit;
  EvaluationPeriods?: number;
  Threshold?: number;
  ComparisonOperator?: ComparisonOperator;
  EvaluateLowSampleCountPercentile?: string;
}

export type CloudWatchAlarmMessage = {
  AlarmName: string;
  AlarmDescription: string | null;
  AWSAccountId: string;
  NewStateValue: StateValue;
  OldStateValue: StateValue;
  NewStateReason: string;
  StateChangeTime: string;
  Region: string;
  Trigger: Metric;
};

interface EventAlarmBaseMessage {
  type: 'EventAlarmMessage';
  resourceType: ResourceCategory;
  tenantAccount: string;
}

export interface EventAlarmEc2Message extends EventAlarmBaseMessage {
  resourceType: 'EC2';
  desiredStateByInstanceType: Record<
    string,
    {
      hardLimit: number;
      transitToAlarm: boolean;
    }
  >;
}

export interface EventAlarmS3Message extends EventAlarmBaseMessage {
  resourceType: 'S3';
  transitToAlarm: boolean;
}

export interface EventAlarmEBSMessage extends EventAlarmBaseMessage {
  resourceType: 'EBS';
  instanceType: string;
  transitToAlarm: boolean;
}

export type EventAlarmMessage = EventAlarmEc2Message | EventAlarmS3Message | EventAlarmEBSMessage;

export type AlarmMessage = CloudWatchAlarmMessage | EventAlarmMessage;

export function isEventAlarmMessage(message: AlarmMessage): message is EventAlarmMessage {
  return (message as EventAlarmMessage).type === 'EventAlarmMessage';
}
