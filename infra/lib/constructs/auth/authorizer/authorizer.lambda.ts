/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Duration } from 'aws-cdk-lib';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';

import { LambdaBaseRole } from '../../core';

export interface AuthorizerLambdaProps {
  jwtSecret: Secret;
}

export class AuthorizerLambda extends NodejsFunction {
  constructor(scope: Construct, props: AuthorizerLambdaProps) {
    super(scope, 'AuthorizerLambda', {
      entry: `${__dirname}/authorizer.handler.ts`,
      description: 'Authorizes requests against the API Gateway',
      timeout: Duration.seconds(6),
      runtime: Runtime.NODEJS_20_X,
      role: new LambdaBaseRole(scope, 'AuthorizerLambdaRole'),
      environment: {
        APP_JWT_SECRET: props.jwtSecret.secretName,
      },
    });

    props.jwtSecret.grantRead(this);
  }
}
