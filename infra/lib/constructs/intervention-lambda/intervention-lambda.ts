/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Duration } from 'aws-cdk-lib';
import { Architecture, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { IConstruct } from 'constructs';

import { LambdaBaseRole } from '../core';

export interface InterventionLambdaProps {
  namespace: string;
  tenantRoleName: string;
  tenants: string[];
  ec2InterventionMode: string;
  isDevelopmentEnv: boolean;
}

export class InterventionLambda extends NodejsFunction {
  constructor(scope: IConstruct, id: string, props: InterventionLambdaProps) {
    super(scope, id, {
      runtime: Runtime.NODEJS_20_X,
      description: 'Intervention Action Lambda',
      entry: `${__dirname}/intervention-lambda.handler.ts`,
      architecture: Architecture.X86_64,
      role: new LambdaBaseRole(scope, 'InterventionLambdaRole'),
      timeout: Duration.minutes(1),
      environment: {
        APP_NAMESPACE: props.namespace,
        APP_TENANT_ROLE_NAME: props.tenantRoleName,
        APP_TENANTS: JSON.stringify(props.tenants),
        APP_EC2_INTERVENTION_MODE: props.ec2InterventionMode,
        LOG_LEVEL: props.isDevelopmentEnv ? 'DEBUG' : 'INFO',
      },
    });
  }
}
