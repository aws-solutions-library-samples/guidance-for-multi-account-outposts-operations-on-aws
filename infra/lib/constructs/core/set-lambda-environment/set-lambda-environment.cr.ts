/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CustomResource, Duration } from 'aws-cdk-lib';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { IFunction, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NagSuppressions } from 'cdk-nag';
import { Construct, IConstruct } from 'constructs';

import path from 'path';
import { SingletonNodeJsFunction } from '../singleton-nodejs-function';
import { SingletonProvider } from '../singleton-provider';
import { SetLambdaEnvironmentHandlerProps } from './set-lambda-environment-props';

export interface SetLambdaEnvironmentProps<T extends object> {
  /**
   * The lambda function
   */
  function: IFunction;

  /**
   * If set, all pre-existing environment variables will be kept.
   * Otherwise, the environment will be completely replaced with the values in `environment`.
   *
   * @default false - The environment is replaced
   */
  keepExisting?: boolean;

  /**
   * The environment variables to set in the lambda function.
   */
  environment: T;

  /**
   * The runtime to use for the lambda function.
   *
   * Note: NodeJS v20 is not available in all regions yet.
   * If you encounter deployment errors, provide an older runtime version here.
   *
   * @default Runtime.NODEJS_20_X
   */
  runtime?: Runtime;
}

const uuid = 'bda4592c-e6c4-436c-a493-843a051e720e';

/**
 * Set the environment of a lambda function.
 *
 * You would typically use this to avoid circular references that are created by configuration variables.
 */
export class SetLambdaEnvironment<T extends object> extends Construct {
  constructor(scope: IConstruct, id: string, props: SetLambdaEnvironmentProps<T>) {
    super(scope, id);

    const runtime = props.runtime ?? Runtime.NODEJS_20_X;

    const onEventHandler = new SingletonNodeJsFunction(this, 'onEventHandler', {
      entry: path.join(__dirname, './set-lambda-environment.handler.ts'),
      runtime,
      memorySize: 1024,
      timeout: Duration.minutes(5),
      lambdaPurpose: 'SetLambdaEnvironmentLambda',
      uuid,
    }).function;

    onEventHandler.addToRolePolicy(
      new PolicyStatement({
        actions: ['lambda:GetFunctionConfiguration', 'lambda:UpdateFunctionConfiguration'],
        resources: [props.function.functionArn],
      }),
    );

    const provider = new SingletonProvider(this, 'Provider', {
      onEventHandler,
      providerPurpose: 'SetLambdaEnvironmentProvider',
      uuid,
    });

    const properties: SetLambdaEnvironmentHandlerProps & { runEnforcer: number } = {
      runEnforcer: Date.now(), // The CR need to run on every deployment as other constructs can override the env
      functionName: props.function.functionName,
      environment: props.environment as Record<string, string>,
      keepExisting: props.keepExisting ? 'on' : 'off',
    };

    new CustomResource(this, 'Resource', {
      resourceType: `Custom::Set-Lambda-Environment`,
      serviceToken: provider.serviceToken,
      properties,
    });

    NagSuppressions.addResourceSuppressions(
      onEventHandler.role!,
      [
        {
          id: 'AwsSolutions-IAM4',
          reason: 'Using Lambda Basic Execution Role',
          appliesTo: ['Policy::arn:<AWS::Partition>:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole'],
        },
      ],
      true,
    );
  }
}
