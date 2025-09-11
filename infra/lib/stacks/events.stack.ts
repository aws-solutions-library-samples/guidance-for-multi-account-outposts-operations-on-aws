/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Duration, PhysicalName, Stack } from 'aws-cdk-lib';
import { CfnEventBusPolicy, EventBus, Rule, RuleTargetInput, Schedule } from 'aws-cdk-lib/aws-events';
import { LambdaFunction } from 'aws-cdk-lib/aws-events-targets';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Key } from 'aws-cdk-lib/aws-kms';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { Topic } from 'aws-cdk-lib/aws-sns';
import { NagSuppressions } from 'cdk-nag';
import { IConstruct } from 'constructs';

import { tenantEventPattern } from '../config/tenant-event-pattern';
import { EventsLambda } from '../constructs/events-lambda/events-lambda';
import { ResourceNames } from '../utils/resource-names';

interface EventsStackProps {
  config: ApplicationConfig;
  interventionTopic: Topic;
  interventionKey: Key;
}

export class EventsStack extends Stack {
  public readonly eventBus: EventBus;
  public readonly eventsLambda: IFunction;

  constructor(scope: IConstruct, id: string, props: EventsStackProps) {
    super(scope, id, {
      description: 'Cross account events and aggregation (SO9606)',
    });

    this.eventBus = new EventBus(this, 'TenantsBus', {
      eventBusName: PhysicalName.GENERATE_IF_NEEDED, // for cross-account access
    });

    for (const tenant of props.config.tenantAwsAccounts) {
      new CfnEventBusPolicy(this, `TenantsBusPolicy${tenant.account}`, {
        statementId: `allow-${tenant.account}-put-${props.config.namespace}`,
        action: 'events:PutEvents',
        principal: tenant.account,
        eventBusName: this.eventBus.eventBusName,
      });
    }

    const eventBusToLambdaRule = new Rule(this, 'EventBusToStreamRule', {
      eventBus: this.eventBus,
      eventPattern: tenantEventPattern,
    });

    this.eventsLambda = new EventsLambda(this, 'EventsLambda', {
      namespace: props.config.namespace,
      interventionTopic: props.interventionTopic,
      interventionKey: props.interventionKey,
      ec2InstanceTypes: props.config.outpostConfig.ec2Types,
      outpostId: props.config.outpostConfig.outpostId,
      isDevelopmentEnv: props.config.isDevelopmentEnv,
    });

    eventBusToLambdaRule.addTarget(new LambdaFunction(this.eventsLambda));

    for (const tenantAccount of props.config.tenantAwsAccounts) {
      const cronEvent = new Rule(this, `cronRule${tenantAccount.account}`, {
        schedule: Schedule.rate(Duration.minutes(1)),
      });

      cronEvent.addTarget(
        new LambdaFunction(this.eventsLambda, {
          event: RuleTargetInput.fromObject({
            type: 'scheduled-check',
            account: tenantAccount.account,
          }),
        }),
      );
    }

    this.eventsLambda.addToRolePolicy(
      new PolicyStatement({
        actions: ['sts:AssumeRole'],
        resources: props.config.tenantAwsAccounts.map(({ account }) =>
          this.formatArn({
            account,
            region: '',
            service: 'iam',
            resource: 'role',
            resourceName: ResourceNames.lookupRoleName(props.config.namespace),
          }),
        ),
      }),
    );

    NagSuppressions.addResourceSuppressions(
      this.eventsLambda.role!,
      [
        {
          id: 'AwsSolutions-IAM5',
          appliesTo: ['Resource::*'],
          reason: 'TODO: Investigate if this can be more granular',
        },
        {
          id: 'AwsSolutions-IAM5',
          reason: 'Key Access for topic',
          appliesTo: ['Action::kms:ReEncrypt*', 'Action::kms:GenerateDataKey*'],
        },
      ],
      true,
    );
  }
}
