/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Stack } from 'aws-cdk-lib';
import { Key } from 'aws-cdk-lib/aws-kms';
import { Function } from 'aws-cdk-lib/aws-lambda';
import { Topic } from 'aws-cdk-lib/aws-sns';
import { LambdaSubscription } from 'aws-cdk-lib/aws-sns-subscriptions';
import { IConstruct } from 'constructs';

import { InterventionLambda } from '../constructs/intervention-lambda/intervention-lambda';
import { ResourceNames } from '../utils/resource-names';

interface InterventionStackProps {
  config: ApplicationConfig;
}

export class InterventionStack extends Stack {
  public interventionTopic: Topic;
  public interventionKey: Key;
  public interventionLambda: Function;

  constructor(scope: IConstruct, id: string, props: InterventionStackProps) {
    super(scope, id, {
      description: 'Alert Interventions',
    });

    this.interventionKey = new Key(this, 'alertingKey', {
      enableKeyRotation: true,
    });

    this.interventionTopic = new Topic(this, 'alertTopic', {
      masterKey: this.interventionKey,
    });

    this.interventionLambda = new InterventionLambda(this, 'InterventionLambda', {
      namespace: props.config.namespace,
      tenantRoleName: props.config.tenantRoleName ?? ResourceNames.tenantRoleName(props.config.namespace),
      tenants: props.config.tenantAwsAccounts.map((account) => account.account),
      ec2InterventionMode: props.config.ec2InterventionMode!,
      isDevelopmentEnv: props.config.isDevelopmentEnv,
    });

    this.interventionTopic.addSubscription(new LambdaSubscription(this.interventionLambda));
  }
}
