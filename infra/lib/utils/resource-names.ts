/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * A collection of functions for reusable resource name generation.
 */
export class ResourceNames {
  /**
   * Name of the policy that denies ec2:RunInstances of a instance type.
   * @param namespace A unique namespace to allow multiple deployment stages
   * @param instanceType EC2 instance type.
   * @returns DenyRunInstances policy name.
   */
  public static denyRunInstancePolicyName = (namespace: string, instanceType: string) =>
    `${namespace}-DenyRunInstances-${instanceType}`;

  /**
   * Name of the policy that denies ec2:CreateVolume of an EBS volume type.
   * @param namespace A unique namespace to allow multiple deployment stages
   * @param instanceType EBS volume type.
   * @returns DenyCreateVolume policy name.
   */
  public static denyCreateVolumePolicyName = (namespace: string, volumeType: string) =>
    `${namespace}-DenyCreateVolume-${volumeType}`;

  /**
   * Name of the policy that denies s3-outposts:CreateBucket and s3-outposts:PutObject.
   * @param namespace A unique namespace to allow multiple deployment stages
   * @returns DenyPutObject policy name.
   */
  public static denyS3OutpostsPolicyName = (namespace: string) => `${namespace}-DenyS3`;

  /**
   * Policy ARN from account id and policy name.
   * @param partition AWS Partition
   * @param account Account ID.
   * @param policyName Policy name.
   * @returns Policy ARN.
   */
  public static policyARN = (partition: string, account: string, policyName: string) =>
    `arn:${partition}:iam::${account}:policy/${policyName}`;

  /**
   * Name of the tenant role assumed by a tenant to access the outpost.
   * @param namespace A unique namespace to allow multiple deployment stages
   * @returns TenantRole name.
   */
  public static tenantRoleName = (namespace: string) => `${namespace}-TenantRole`;

  /**
   * Name of the role that is assumed in the tenant account to perform interventions
   * @param namespace A unique namespace to allow multiple deployment stages
   * @returns InterventionRole Name
   */
  public static interventionRoleName = (namespace: string) => `${namespace}-InterventionRole`;

  /**
   * Name of the role that is assumed in the tenant account to perform lookups.
   * @param namespace A unique namespace to allow multiple deployment stages
   * @returns LookupRole Name
   */
  public static lookupRoleName = (namespace: string) => `${namespace}-LookupRole`;
}
