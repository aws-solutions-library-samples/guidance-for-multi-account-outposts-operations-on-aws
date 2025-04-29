/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export type OutpostConfig = {
  instanceFamilies: string[];
  ec2Types: string[];
  volumeTypes: string[];
  accountIds: string[];
  outpostIds: string[];
  awsRegion: string;
};

export const outpostConfig: OutpostConfig = {
  instanceFamilies: ['M5', 'R5'],
  ec2Types: ['m5.2xlarge', 'm5.xlarge', 'r5.2xlarge', 'r5.4xlarge', 'r5.8xlarge', 'r5.xlarge', 't2.micro'],
  volumeTypes: ['gp2', 'gp3'],
  accountIds: ['111111', '222222', '333333'],
  outpostIds: ['op-00000000000000000'],
  awsRegion: 'eu-west-2',
};
