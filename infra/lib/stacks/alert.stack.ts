/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Stack } from 'aws-cdk-lib';
import { Alarm, Metric } from 'aws-cdk-lib/aws-cloudwatch';
import { SnsAction } from 'aws-cdk-lib/aws-cloudwatch-actions';
import { ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import type { Key } from 'aws-cdk-lib/aws-kms';
import type { Topic } from 'aws-cdk-lib/aws-sns';
import { IConstruct } from 'constructs';

interface AlertStackProps {
  config: ApplicationConfig;
  metrics: Metric[];
  interventionTopic: Topic;
  interventionKey: Key;
  hardLimitAlarms: Alarm[];
  softLimitAlarms: Alarm[];
}

export class AlertStack extends Stack {
  constructor(scope: IConstruct, id: string, props: AlertStackProps) {
    super(scope, id, {
      description: 'Alerts',
    });

    const alarmPrincipal = new ServicePrincipal('cloudwatch.amazonaws.com');
    props.interventionKey.grantEncryptDecrypt(alarmPrincipal);
    props.interventionTopic.grantPublish(alarmPrincipal);

    // TODO only enable hard limit alarm actions for S3
    props.hardLimitAlarms.forEach((alarm) => {
      const snsAction = new SnsAction(props.interventionTopic);
      alarm.addAlarmAction(snsAction);
      alarm.addInsufficientDataAction(snsAction);
      alarm.addOkAction(snsAction);
    });
  }
}
