/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Duration, Stack } from 'aws-cdk-lib';
import { UserPool, UserPoolOperation } from 'aws-cdk-lib/aws-cognito';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Architecture, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NagSuppressions } from 'cdk-nag';
import { Construct } from 'constructs';

import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import path from 'path';
import { LambdaBaseRole } from '../../core/lambda-base-role';

export interface PostConfirmationLambdaProps {
  /**
   * The UserPool that this function will be associated with.
   */
  userPool: UserPool;

  /**
   * The system architectures compatible with this lambda function.
   * @default Architecture.X86_64
   */
  architecture?: Architecture;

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

/**
 * A Lambda function that will be invoked when a new user is introduced to the pool either
 * via federation or self-signup.
 */
export class PostConfirmationLambda extends NodejsFunction {
  private idpRoleMapping: Record<string, string>;

  constructor(scope: Construct, props: PostConfirmationLambdaProps) {
    const roleName = 'CognitoPostConfirmationLambdaRole';
    const runtime = props.runtime ?? Runtime.NODEJS_20_X;

    super(scope, 'CognitoPostConfirmationLambda', {
      entry: path.join(__dirname, './post-confirmation.handler.ts'),
      description: 'Runs after a new self sign up or federated user is confirmed with Cognito',
      timeout: Duration.seconds(6),
      runtime,
      role: new LambdaBaseRole(scope, roleName),
      architecture: props.architecture,
    });
    this.idpRoleMapping = {};

    this.addToRolePolicy(
      new PolicyStatement({
        sid: 'userPoolAccess',
        actions: ['cognito-idp:AdminAddUserToGroup', 'cognito-idp:GetGroup', 'cognito-idp:CreateGroup'],
        resources: [
          Stack.of(this).formatArn({
            service: 'cognito-idp',
            resource: 'userpool',
            resourceName: '*', // specifying the userpool id creates a circular reference
          }),
        ],
      }),
    );

    NagSuppressions.addResourceSuppressionsByPath(Stack.of(this), `${scope.node.path}/${roleName}/DefaultPolicy`, [
      {
        id: 'AwsSolutions-IAM5',
        reason: 'The UserPool ID cannot be specified in the Lambda permissions as it would create a circular reference',
        appliesTo: [{ regex: /^Resource::(.*):cognito-idp:(.*):userpool\/\*/g.toString() }],
      },
    ]);

    props.userPool.addTrigger(UserPoolOperation.POST_CONFIRMATION, this);
  }

  /**
   * Sets the role that will be assigned to a new user that was
   * introduced via the self-signup process.
   *
   * @param userRole The role to assign
   */
  setUserRoleForSelfSignUp(userRole: string): void {
    this.addEnvironment('APP_SELF_SIGNUP_USER_ROLE', userRole);
  }

  /**
   * Sets the role that will be assigned to a new user that was
   * introduced via a specific federated identity provider (IDP).
   *
   * Different roles can be assigned to different IDPs.
   *
   * @param identityProviderName The IDPs name
   * @param userRole The role to assign
   */
  setUserRoleForExternalIdentityProvider(identityProviderName: string, userRole: string): void {
    this.idpRoleMapping[identityProviderName] = userRole;
    this.addEnvironment('APP_EXTERNAL_IDP_USER_ROLES', JSON.stringify(this.idpRoleMapping));
  }
}
