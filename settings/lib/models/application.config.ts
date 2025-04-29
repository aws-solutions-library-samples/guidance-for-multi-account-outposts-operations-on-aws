/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Ec2InterventionMode, EnvType, IApplicationConfig, Region, RegionNames } from './application-interface.config';
import { OutpostConfig } from './outpost.config';

export class ApplicationConfig implements IApplicationConfig {
  awsRegion!: Region;
  awsProfile!: string;
  awsAccount!: string;
  awsEmail!: string;
  tenantAwsAccounts!: { profile: string; account: string; email: string }[];
  envName!: string;
  solutionName!: string;
  solutionFullName!: string;
  envType!: EnvType;
  outpostConfig!: OutpostConfig;

  bootstrapGlobalRegion?: boolean;

  outpostAvailabilityZone!: string;
  outpostId?: string;

  cicdTargetAwsAccount?: string;
  cicdPipelineAwsAccount?: string;
  cicdAwsProfile?: string;
  cicdAwsRegion?: Region;
  cicdSlackNotifications?: {
    channelId: string;
    workspaceId: string;
  };
  enableCodeScanPipeline?: boolean;

  metricsNamespace?: string;
  metricsAwsAccount?: string;

  codeCommitRepository?: string;
  codeCommitBranch?: string;

  codeArtifactAccountId?: string;
  codeArtifactDomain?: string;
  codeArtifactRepository?: string;
  codeArtifactRegion?: string;
  codeArtifactNamespace?: string;

  tenantRoleName?: string;

  samlCert!: string;
  samlEntryPoint!: string;
  samlLogoutUrl!: string;

  installOutpostEmulator?: boolean;

  outpostTotalS3Bytes?: number;

  ec2InterventionMode?: Ec2InterventionMode = 'none';

  constructor(attr: IApplicationConfig & { envName: string }) {
    Object.assign(this, attr);
  }

  get awsRegionShortName(): string {
    return RegionNames[this.awsRegion!];
  }

  get namespace(): string {
    return `${this.envName}-${this.awsRegionShortName}-${this.solutionName}`;
  }

  get dbPrefix(): string {
    return this.namespace;
  }

  get isDevelopmentEnv(): boolean {
    return this.envType === EnvType.Dev;
  }
}
