/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Duration } from 'aws-cdk-lib';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Architecture, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { NagSuppressions } from 'cdk-nag';
import { IConstruct } from 'constructs';

import { LambdaBaseRole } from '../core';

export interface EmulationLambdaProps {
  namespace: string;
  tenant: string;
  ec2InstanceTypes: string[];
  outpostId: string;
}

export class EmulationLambda extends NodejsFunction {
  constructor(scope: IConstruct, id: string, props: EmulationLambdaProps) {
    super(scope, id, {
      runtime: Runtime.NODEJS_20_X,
      description: 'Outpost Emulation Lambda',
      entry: `${__dirname}/emulation-lambda.handler.ts`,
      architecture: Architecture.X86_64,
      role: new LambdaBaseRole(scope, 'emulationLambdaRole'),
      timeout: Duration.minutes(5),
      environment: {
        APP_NAMESPACE: props.namespace,
        APP_TENANT: props.tenant,
        APP_INSTANCETYPES: JSON.stringify(props.ec2InstanceTypes),
        APP_OUTPOST_ID: props.outpostId,
      },
    });

    this.addToRolePolicy(
      new PolicyStatement({
        sid: 'cloudwatchMetrics',
        actions: ['cloudwatch:PutMetricData'],
        resources: ['*'],
      }),
    );

    NagSuppressions.addResourceSuppressions(
      this.role!,
      [{ id: 'AwsSolutions-IAM5', reason: 'PutMetricData requires wildcard resource' }],
      true,
    );
  }
}
