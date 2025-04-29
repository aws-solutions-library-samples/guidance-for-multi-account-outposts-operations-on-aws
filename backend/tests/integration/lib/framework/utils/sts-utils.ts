/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { STS } from '@aws-sdk/client-sts';
import { defaultProvider } from '@aws-sdk/credential-provider-node';

/**
 * Returns the aws account id of the holder of the credentials
 */
export async function getCallerAccountId(props: { awsRegion: string; awsProfile: string }): Promise<string> {
  const sts = new STS({
    region: props.awsRegion,
    credentials: defaultProvider({ profile: props.awsProfile }),
  });
  const response = await sts.getCallerIdentity({});
  return response.Account!;
}
