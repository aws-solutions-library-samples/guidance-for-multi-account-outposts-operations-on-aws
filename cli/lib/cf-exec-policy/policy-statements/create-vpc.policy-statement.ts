/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';

/**
 * Attach this policy statement when you want to create a default VPC
 */
export const createVpcPolicyStatement = new PolicyStatement({
  sid: 'createVpcPolicy',
  actions: [
    'ec2:CreateVpc',
    'ec2:CreateSecurityGroup',
    'ec2:CreateTags',
    'ec2:CreateInternetGateway',
    'ec2:CreateVpcEndpoint',
    'ec2:CreateRoute',
    'ec2:CreateRouteTable',
    'ec2:CreateSubnet',
    'ec2:CreateFlowLogs',
    'ec2:CreateNatGateway',

    'ec2:AllocateAddress',
    'ec2:AttachInternetGateway',
    'ec2:DetachInternetGateway',
    'ec2:DescribeAvailabilityZones',
    'ec2:DescribeInternetGateways',
    'ec2:DescribeSecurityGroups',
    'ec2:DescribeAddresses',
    'ec2:DescribeAccountAttributes',
    'ec2:DescribeSubnets',
    'ec2:DescribeRouteTables',
    'ec2:DescribeVpcs',
    'ec2:DescribeVpcEndpoints',
    'ec2:DescribeFlowLogs',
    'ec2:DescribeNatGateways',
    'ec2:DisassociateRouteTable',
    'ec2:RevokeSecurityGroupEgress',
    'ec2:AuthorizeSecurityGroupIngress',
    'ec2:AuthorizeSecurityGroupEgress',
    'ec2:AssociateRouteTable',
    'ec2:ModifyVpcAttribute',
    'ec2:ModifySubnetAttribute',
    'ec2:ReleaseAddress',

    'ec2:DeleteNatGateway',
    'ec2:DeleteFlowLogs',
    'ec2:DeleteSubnet',
    'ec2:DeleteRouteTable',
    'ec2:DeleteRoute',
    'ec2:DeleteVpcEndpoints',
    'ec2:DeleteInternetGateway',
    'ec2:DeleteTags',
    'ec2:DeleteSecurityGroup',
    'ec2:DeleteVpc',
  ],
  resources: ['*'],
});
