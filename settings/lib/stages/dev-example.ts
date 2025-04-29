/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { IApplicationConfig, EnvType } from '../models/application-interface.config';

/**
 * Use a config similar to the example below for local development.
 *
 * To use the same config in a demo deployment, see demo-example.ts.
 * Replace applicationConfig in demo-example.ts with the config below.
 */
const config: IApplicationConfig = {
  awsRegion: 'eu-west-2',
  awsProfile: 'account_profile',
  awsEmail: 'test@example.com',
  solutionName: 'multi-tenancy-outposts',
  solutionFullName: 'Multi-tenancy Outposts',
  envType: EnvType.Dev,
  outpostConfig: {
    instanceFamilies: ['M5', 'R5'],
    ec2Types: ['m5.2xlarge', 'm5.xlarge', 'r5.2xlarge', 'r5.4xlarge', 'r5.8xlarge', 'r5.xlarge'],
    volumeTypes: ['gp2', 'gp3'],
    accountIds: ['111111', '222222', '333333'],
    outpostId: 'op-00000000000000000',
  },
  awsAccount: '000000000000', // Customer (Outpost owner) account ID, eg '123456'
  tenantAwsAccounts: [{ account: '000000000000', profile: 'tenant1', email: 'test@example.com' }],
  outpostAvailabilityZone: 'eu-west-2c',

  samlCert: '',
  samlEntryPoint: '',
  samlLogoutUrl: '',

  cicdTargetAwsAccount: '000000000000',
  cicdPipelineAwsAccount: '000000000000',
  cicdAwsProfile: 'common',
  cicdAwsRegion: 'us-west-2',
  cicdSlackNotifications: {
    channelId: '00000000000',
    workspaceId: '00000000000',
  },
};

export default config;
