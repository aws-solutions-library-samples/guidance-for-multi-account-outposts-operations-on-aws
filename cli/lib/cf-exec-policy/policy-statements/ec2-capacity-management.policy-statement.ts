/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';

export const ec2CapacityManagementPolicyStatement = new PolicyStatement({
  sid: 'ec2CapacityPolicy',
  actions: ['ec2:*', 'ram:*', 'resource-groups:*'],
  resources: ['*'],
});
