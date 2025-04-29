/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Duration, Stack } from 'aws-cdk-lib';
import { Rule, Schedule } from 'aws-cdk-lib/aws-events';
import { LambdaFunction } from 'aws-cdk-lib/aws-events-targets';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { IConstruct } from 'constructs';

import { EmulationLambda } from '../constructs/emulation-lambda/emulation-lambda';
import { ResourceNames } from '../utils/resource-names';

export interface EmulationStackProps {
  config: ApplicationConfig;
}

export class EmulationStack extends Stack {
  constructor(scope: IConstruct, id: string, props: EmulationStackProps) {
    super(scope, id, {
      description: 'Outpost Emulation',
    });

    const emulationLambda = new EmulationLambda(this, 'emulationLambda', {
      namespace: props.config.namespace,
      tenant: props.config.tenantAwsAccounts[0].account,
      ec2InstanceTypes: props.config.outpostConfig.ec2Types,
      outpostId: props.config.outpostConfig.outpostId,
    });

    const cronEvent = new Rule(this, 'cronRule', {
      schedule: Schedule.rate(Duration.minutes(5)),
    });

    cronEvent.addTarget(new LambdaFunction(emulationLambda));

    emulationLambda.addToRolePolicy(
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
  }
}
