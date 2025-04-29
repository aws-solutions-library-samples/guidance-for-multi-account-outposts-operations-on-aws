/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { PolicyDocument, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { cicdPolicyStatement } from './policy-statements/cicd.policy-statement';
import { ec2CapacityManagementPolicyStatement } from './policy-statements/ec2-capacity-management.policy-statement';

/**
 * There are several ready-made policy statements in the subfolder `policy-statements`.
 *
 * For example, policies for VPC creation and importing can be found there.
 */

const corePermissions = new PolicyStatement({
  sid: 'corePermissions',
  actions: [
    'apigateway:*',
    'cloudfront:*',
    'dynamodb:*',
    'iam:*',
    'kms:*',
    'lambda:*',
    'logs:*',
    's3:*',
    'ssm:*',
    'wafv2:*',
    'cloudwatch:*',
    'secretsmanager:*',
    'kinesis:*',
    'kinesisanalytics:*',
  ],
  resources: ['*'],
});

/**
 * CloudFormation execution policy
 */
export const cloudFormationExecPolicy = new PolicyDocument({
  statements: [cicdPolicyStatement, corePermissions, ec2CapacityManagementPolicyStatement],
});
