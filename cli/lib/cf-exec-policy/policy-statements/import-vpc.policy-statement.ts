/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';

/**
 * Attach this policy statement when you want to import an existing VPC
 */
export const importVpcPolicyStatement = new PolicyStatement({
  sid: 'importVpcPolicy',
  actions: ['ec2:DescribeVpcs', 'ec2:DescribeSecurityGroups', 'ec2:DescribeSubnets'],
  resources: ['*'],
});
