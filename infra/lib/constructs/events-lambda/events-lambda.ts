/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Duration } from 'aws-cdk-lib';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Key } from 'aws-cdk-lib/aws-kms';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Topic } from 'aws-cdk-lib/aws-sns';
import { IConstruct } from 'constructs';

import { LambdaBaseRole } from '../core';

export interface EventsLambdaProps {
  namespace: string;
  interventionTopic: Topic;
  interventionKey: Key;
  ec2InstanceTypes: string[];
  outpostId: string;
  isDevelopmentEnv: boolean;
}

export class EventsLambda extends NodejsFunction {
  constructor(scope: IConstruct, id: string, props: EventsLambdaProps) {
    super(scope, id, {
      runtime: Runtime.NODEJS_20_X,
      description: 'Events Lambda',
      entry: `${__dirname}/events-lambda.handler.ts`,
      role: new LambdaBaseRole(scope, 'EventsLambdaRole'),
      timeout: Duration.minutes(1),
      environment: {
        APP_NAMESPACE: props.namespace,
        APP_INTERVENTION_TOPIC_ARN: props.interventionTopic.topicArn,
        APP_INSTANCETYPES: JSON.stringify(props.ec2InstanceTypes),
        APP_OUTPOST_ID: props.outpostId,
        LOG_LEVEL: props.isDevelopmentEnv ? 'DEBUG' : 'INFO',
      },
    });

    props.interventionTopic.grantPublish(this);
    props.interventionKey.grantEncryptDecrypt(this);

    this.addToRolePolicy(
      new PolicyStatement({
        sid: 'cloudwatchAlarmRead',
        actions: ['cloudwatch:DescribeAlarms'],
        resources: ['*'],
      }),
    );
  }
}
