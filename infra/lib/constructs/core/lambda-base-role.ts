/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ArnFormat, PhysicalName, Stack } from 'aws-cdk-lib';
import { NagSuppressions } from 'cdk-nag';
import { ManagedPolicy, PolicyDocument, PolicyStatement, Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { IConstruct } from 'constructs';

export interface LambdaBaseRoleProps {
  functionName?: string;
  forLambdaInVpc?: boolean;
  roleName?: string;
}

/**
 * A role that can be used as a base execution role for Lambdas.
 * The advantage over the default CDK role is that
 * this role comes with the required cdk-nag suppressions.
 */
export class LambdaBaseRole extends Role {
  constructor(scope: IConstruct, id: string, props?: LambdaBaseRoleProps) {
    super(scope, id, {
      assumedBy: new ServicePrincipal('lambda.amazonaws.com'),
      roleName: props?.roleName ?? PhysicalName.GENERATE_IF_NEEDED,
      managedPolicies: props?.forLambdaInVpc
        ? [ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaVPCAccessExecutionRole')]
        : [],
      inlinePolicies: {
        logAccess: new PolicyDocument({
          statements: [
            new PolicyStatement({
              actions: ['logs:CreateLogGroup', 'logs:CreateLogStream', 'logs:PutLogEvents'],
              resources: [
                Stack.of(scope).formatArn({
                  service: 'logs',
                  resource: 'log-group',
                  resourceName: `/aws/lambda/${props?.functionName ?? '*'}`,
                  arnFormat: ArnFormat.COLON_RESOURCE_NAME,
                }),
                Stack.of(scope).formatArn({
                  service: 'logs',
                  resource: 'log-group',
                  resourceName: `/aws/lambda/${props?.functionName ?? '*'}:log-stream:*`,
                  arnFormat: ArnFormat.COLON_RESOURCE_NAME,
                }),
              ],
            }),
          ],
        }),
      },
    });

    if (props?.forLambdaInVpc) {
      NagSuppressions.addResourceSuppressions(
        this,
        [
          {
            id: 'AwsSolutions-IAM4',
            reason:
              'Using the managed policy service-role/AWSLambdaVPCAccessExecutionRole to allow Lambda to create ENI in subnets when Lambda is deployed in a VPC',
            appliesTo: ['Policy::arn:<AWS::Partition>:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole'],
          },
        ],
        true,
      );
    }

    NagSuppressions.addResourceSuppressions(
      this,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'The Lambda function needs to create a log stream',
          appliesTo: [
            {
              regex: /^Resource::(.*):log-group:\/aws\/lambda\//g.toString(),
            },
          ],
        },
      ],
      true,
    );
  }
}
