/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { PolicyDocument, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { cicdPolicyStatement } from './policy-statements/cicd.policy-statement';

const corePermissions = new PolicyStatement({
  sid: 'corePermissions',
  actions: ['iam:*', 'kms:*', 'lambda:*', 'logs:*', 's3:*', 'ssm:*', 'sqs:*'],
  resources: ['*'],
});

export const tenantCloudFormationExecPolicy = new PolicyDocument({
  statements: [cicdPolicyStatement, corePermissions /* Add additional policies here */],
});
