/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { AlarmNS, MetricDimensions, MetricNS, MetricName, cartesian, getAlarmName } from '@amzn/ee-alarm-helper';
import { ApplicationConfig } from '@amzn/ee-config';
import assert from 'assert';
import { Duration, Stack } from 'aws-cdk-lib';
import { Alarm, ComparisonOperator, Metric } from 'aws-cdk-lib/aws-cloudwatch';
import { SnsAction } from 'aws-cdk-lib/aws-cloudwatch-actions';
import { ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { Key } from 'aws-cdk-lib/aws-kms';
import { Topic } from 'aws-cdk-lib/aws-sns';
import { EmailSubscription } from 'aws-cdk-lib/aws-sns-subscriptions';
import { IConstruct } from 'constructs';

function zip<K, V>(A: K[], B: V[]) {
  assert(A.length === B.length);
  return A.map((a, i) => [a, B[i]]);
}

export interface OutpostAlarmsStackProps {
  config: ApplicationConfig;
}

type TenantAccount = { account: string; email: string };

type Dimension = 'OutpostId' | 'InstanceType' | 'Account' | 'AccountId' | 'VolumeType';

export class OutpostAlarmsStack extends Stack {
  readonly hardLimitAlarms: Alarm[];
  readonly softLimitAlarms: Alarm[];
  private readonly namespace: string;
  private readonly tenants: { [key: string]: TenantAccount };
  private readonly adminEmail: string;

  constructor(scope: IConstruct, id: string, props: OutpostAlarmsStackProps) {
    super(scope, id, {
      description: 'Outpost metrics',
    });

    this.namespace = props.config.namespace;
    this.tenants = props.config.tenantAwsAccounts.reduce(
      (tenants, curr) => ({ ...tenants, [curr.account]: curr }),
      {} as { [key: string]: TenantAccount },
    );
    this.adminEmail = props.config.awsEmail;

    const instanceTypes = props.config.outpostConfig?.ec2Types ?? [];
    const volumesTypes = props.config.outpostConfig?.volumeTypes ?? [];
    const tenantAccounts = props.config.tenantAwsAccounts.map((a) => a.account);
    const outpostId = props.config.outpostConfig.outpostId;

    // namespace, metricName, statistic, period, dimensions, dimValMatrix, alarmNS, comparisonOperator, threshold
    const hardAlarmConfigs: Parameters<typeof this.alarmFactory>[] = [
      [
        'AWS/Outposts',
        'UsedInstanceType_Count',
        'max',
        Duration.minutes(5),
        ['OutpostId', 'InstanceType'],
        cartesian([outpostId], instanceTypes),
        'hardlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        20,
      ],
      [
        'AWS/Outposts',
        'UsedInstanceType_Count',
        'max',
        Duration.minutes(5),
        ['OutpostId', 'InstanceType', 'Account'],
        cartesian([outpostId], instanceTypes, tenantAccounts),
        'hardlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        7,
      ],
      [
        'AWS/S3Outposts',
        'AccountUsedBytes',
        'max',
        Duration.minutes(5),
        ['OutpostId', 'AccountId'],
        cartesian([outpostId], tenantAccounts),
        'hardlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        500 * 1_000_000_000,
      ],
      [
        'AWS/S3Outposts',
        'AccountUsedBytes',
        'max',
        Duration.minutes(5),
        ['OutpostId'],
        cartesian([outpostId]),
        'hardlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        2000 * 1_000_000_000,
      ],
      [
        'AWS/Outposts',
        'EBSVolumeTypeCapacityUtilizationGB',
        'avg',
        Duration.minutes(5),
        ['OutpostId', 'VolumeType'],
        cartesian([outpostId], volumesTypes),
        'hardlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        500,
      ],
    ];
    const softAlarmConfigs: Parameters<typeof this.alarmFactory>[] = [
      [
        'AWS/Outposts',
        'UsedInstanceType_Count',
        'max',
        Duration.minutes(5),
        ['OutpostId', 'InstanceType'],
        cartesian([outpostId], instanceTypes),
        'softlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        15,
      ],
      [
        'AWS/Outposts',
        'UsedInstanceType_Count',
        'max',
        Duration.minutes(5),
        ['OutpostId', 'InstanceType', 'Account'],
        cartesian([outpostId], instanceTypes, tenantAccounts),
        'softlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        5,
      ],
      [
        'AWS/S3Outposts',
        'AccountUsedBytes',
        'max',
        Duration.minutes(5),
        ['OutpostId', 'AccountId'],
        cartesian([outpostId], tenantAccounts),
        'softlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        400 * 1_000_000_000,
      ],
      [
        'AWS/S3Outposts',
        'AccountUsedBytes',
        'max',
        Duration.minutes(5),
        ['OutpostId'],
        cartesian([outpostId]),
        'softlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        1600 * 1_000_000_000,
      ],
      [
        'AWS/Outposts',
        'EBSVolumeTypeCapacityUtilizationGB',
        'avg',
        Duration.minutes(5),
        ['OutpostId', 'VolumeType'],
        cartesian([outpostId], volumesTypes),
        'softlimit',
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        400,
      ],
    ];

    this.hardLimitAlarms = hardAlarmConfigs.flatMap((alarmConfig) => this.alarmFactory(...alarmConfig));
    this.softLimitAlarms = softAlarmConfigs.flatMap((alarmConfig) => this.alarmFactory(...alarmConfig));
  }

  /**
   * @param namespace Metric namespace.
   * @param metricName Metric name.
   * @param statistic Metric statistic.
   * @param period Metric period.
   * @param dimensions Metric dimensions.
   * @param dimValMatrix A matrix where each row is a possible combination of dimension values, i.e. the matrix is the Cartesian product of possible values of all dimensions.
   * @param alarmNS Alarm namespace/prefix.
   * @param comparisonOperator Alarm comparison operator.
   * @param threshold Alarm threshold.
   * @returns Alarms of the give metric for each row of the dimension value matrix.
   */
  private alarmFactory(
    namespace: string,
    metricName: string,
    statistic: 'avg' | 'min' | 'max' | 'sum',
    period: Duration,
    dimensions: Dimension[],
    dimValMatrix: string[][],
    alarmNS: AlarmNS,
    comparisonOperator: ComparisonOperator,
    threshold: number,
  ) {
    // for each row of the dimension value matrix
    // create a metric and an alarm
    return dimValMatrix
      .map(
        (dimValues) =>
          new Metric({
            namespace,
            statistic,
            metricName,
            account: this.account,
            period,
            dimensionsMap: Object.fromEntries(zip(dimensions, dimValues)),
          }),
      )
      .map((metric) => {
        const alarmName = getAlarmName(
          this.namespace,
          alarmNS,
          metric.namespace as MetricNS,
          metric.metricName as MetricName,
          ...(Object.values(metric.dimensions as Object) as MetricDimensions),
        );
        const alarm = new Alarm(this, alarmName, {
          alarmName,
          metric,
          evaluationPeriods: 1,
          comparisonOperator,
          threshold,
        });
        // TODO refactor to set up actions for both hard limits and soft limits
        if (alarmNS === 'softlimit') {
          // comma separated emails
          let emails = this.adminEmail;

          if (dimensions.includes('Account')) {
            const account = metric.dimensions!.Account;
            emails = this.tenants[account].email;
          }

          if (dimensions.includes('AccountId')) {
            const account = metric.dimensions!.AccountId;
            emails = this.tenants[account].email;
          }

          this.addEmailNotification(alarm, alarmName, emails);
        }
        return alarm;
      });
  }

  private addEmailNotification = (alarm: Alarm, alarmName: string, emails: string) => {
    const masterKey = new Key(this, `${alarmName}-key`, {
      enableKeyRotation: true,
    });
    const topicName = `${alarmName}-topic`.replaceAll('/', '').replaceAll('.', '');
    const topic = new Topic(this, topicName, { topicName, masterKey });
    emails
      .split(',')
      .filter(Boolean)
      .forEach((email: string) => {
        topic.addSubscription(new EmailSubscription(email));
      });
    const alarmPrincipal = new ServicePrincipal('cloudwatch.amazonaws.com');
    masterKey.grantEncryptDecrypt(alarmPrincipal);
    topic.grantPublish(alarmPrincipal);

    alarm.addAlarmAction(new SnsAction(topic));
  };
}
