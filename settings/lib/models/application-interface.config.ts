/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { OutpostConfig } from './outpost.config';

export enum RegionNames {
  'us-east-2' = 'oh',
  'us-east-1' = 'va',
  'us-west-1' = 'ca',
  'us-west-2' = 'or',
  'ap-east-1' = 'hk',
  'ap-south-1' = 'mum',
  'ap-northeast-3' = 'osa',
  'ap-northeast-2' = 'sel',
  'ap-southeast-1' = 'sg',
  'ap-southeast-2' = 'syd',
  'ap-northeast-1' = 'ty',
  'ca-central-1' = 'cac',
  'cn-north-1' = 'cn',
  'cn-northwest-1' = 'nx',
  'eu-central-1' = 'fr',
  'eu-west-1' = 'irl',
  'eu-west-2' = 'ldn',
  'eu-west-3' = 'par',
  'eu-north-1' = 'sth',
  'me-south-1' = 'bhr',
  'sa-east-1' = 'sao',
  'us-gov-east-1' = 'gce',
  'us-gov-west-1' = 'gcw',
}

export enum EnvType {
  /**
   * The Dev environment relaxes some security settings to enable
   * local development. It should never be used for a production account.
   */
  Dev = 'dev',
  Prod = 'prod',
  Demo = 'demo',
}

export const Regions = Object.keys(RegionNames);

export type Region = keyof typeof RegionNames;

export type Ec2InterventionMode = 'none' | 'stop' | 'terminate';

export interface IApplicationConfig {
  awsAccount: string;
  awsRegion: Region;
  awsProfile: string;
  awsEmail: string;
  solutionName: string;
  solutionFullName: string;
  envType: EnvType;

  tenantAwsAccounts?: { profile: string; account: string; email: string }[];
  outpostConfig?: OutpostConfig;

  bootstrapGlobalRegion?: boolean;
  /**
   * EC2 Intervention mode
   *
   * If a tenant account is found to be running more EC2 instances than permitted,
   * the following action is taken:
   *
   * - `none`: No action
   * - `stop`: The most recently launched instances will be stopped
   * - `terminate`: The most recently launched instances will be terminated which may incur data-loss!
   *
   * @default `none`
   */
  ec2InterventionMode?: Ec2InterventionMode;

  /**
   * The AZ of the outpost.
   *
   * For testing: Set to any AZ of your deployment region
   *
   * @example eu-west-2a
   *
   * TODO: Might need to convert that to Zone IDs like euw2-az1
   */
  outpostAvailabilityZone?: string;

  /**
   * The ID of the outpost.
   *
   * For testing: Leave blank
   *
   * @example: op-1234567890abcdefg
   */
  outpostId?: string;

  /**
   * The role in the tenant account that will be used for interventions.
   * If not specified, a new role will be created.
   */
  tenantRoleName?: string;

  /**
   * Total Outpost S3 bytes, used to set the maximum value in the dashboard S3 usage gauges
   * @default 50,000,000,000,000 */
  outpostTotalS3Bytes?: number;

  samlCert?: string;
  samlEntryPoint?: string;
  samlLogoutUrl?: string;

  cicdTargetAwsAccount?: string;
  cicdPipelineAwsAccount?: string;
  cicdAwsProfile?: string;
  cicdAwsRegion?: Region;
  cicdSlackNotifications?: {
    channelId: string;
    workspaceId: string;
  };
  enableCodeScanPipeline?: boolean;

  // Namespace for custom metrics
  metricsNamespace?: string;

  // AWS Account ID where metrics should be published
  metricsAwsAccount?: string;

  // Name of CodeCommit repository from which the solution is being deployed.
  codeCommitRepository?: string;

  // Branch to observe for CICD.
  codeCommitBranch?: string;

  // AWS Account ID for the Code Artifact repository.
  codeArtifactAccountId?: string;

  // Domain of CodeArtifact repository.
  codeArtifactDomain?: string;

  // Name of CodeArtifact repository from which the dependencies will be pulled.
  codeArtifactRepository?: string;

  // AWS Region in which the CodeArtifact resources reside.
  codeArtifactRegion?: string;

  // Namespace of NPM packages to be pulled. (Only namespace dependencies will be pulled from CodeArtifact, others from NPM registry.)
  codeArtifactNamespace?: string;

  installOutpostEmulator?: boolean;
}
