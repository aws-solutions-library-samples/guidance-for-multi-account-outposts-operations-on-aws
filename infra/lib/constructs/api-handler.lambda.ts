/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Duration, PhysicalName } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc, SubnetSelection } from 'aws-cdk-lib/aws-ec2';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Architecture, Code, Function as LambdaFunction, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NagSuppressions } from 'cdk-nag';
import { type IConstruct } from 'constructs';

import { LambdaBaseRole } from './core';

const solutionRootDir = `${__dirname}/../../../`;

export interface ApiHandlerLambdaProps {
  /**
   * The runtime to use for the lambda function.
   *
   * Note: NodeJS v20 is not available in all regions yet.
   * If you encounter deployment errors, provide an older runtime version here.
   *
   * @default Runtime.NODEJS_20_X
   */
  runtime?: Runtime;
  vpcConfig?: {
    vpc: IVpc;
    securityGroups: ISecurityGroup[];
    vpcSubnets: SubnetSelection;
  };
}

export class ApiHandlerLambda extends LambdaFunction {
  constructor(scope: IConstruct, id: string, props: ApiHandlerLambdaProps) {
    super(scope, id, {
      runtime: Runtime.NODEJS_20_X,
      functionName: PhysicalName.GENERATE_IF_NEEDED,
      description: 'Handles all API requests',
      code: Code.fromAsset(`${solutionRootDir}/backend/api/dist`),
      handler: 'index.handler',
      memorySize: 1024,
      timeout: Duration.seconds(6),
      architecture: Architecture.X86_64,
      role: new LambdaBaseRole(scope, 'apiHandlerRole', {
        forLambdaInVpc: !!props.vpcConfig,
      }),
      ...props.vpcConfig,
    });

    this.addToRolePolicy(
      new PolicyStatement({
        sid: 'ec2CapacityReservations',
        actions: ['ec2:DescribeCapacityReservations'],
        resources: ['*'],
      }),
    );

    this.addToRolePolicy(
      new PolicyStatement({
        sid: 'cloudwatchAlarmRW',
        actions: ['cloudwatch:DescribeAlarms', 'cloudwatch:PutMetricAlarm'],
        resources: ['*'],
      }),
    );

    this.addToRolePolicy(
      new PolicyStatement({
        sid: 'cloudwatchMetricR',
        actions: ['cloudwatch:GetMetricData'],
        resources: ['*'],
      }),
    );

    NagSuppressions.addResourceSuppressions(
      this.role!,
      [{ id: 'AwsSolutions-IAM5', reason: 'DescribeCapacityReservations requires wildcard resource' }],
      true,
    );
  }

  override addEnvironment(): this {
    throw new Error('Environment variables must be set in the DeploymentStack using SetLambdaEnvironment!');
  }
}
