/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { STS } from '@aws-sdk/client-sts';
import { defaultProvider } from '@aws-sdk/credential-provider-node';

interface ResolveAccountProps {
  awsProfile: string;
  awsRegion: string;
}

export interface ResolvedAccount {
  awsPartition: string;
  awsAccountId: string;
}

export async function resolveAwsAccount({ awsProfile, awsRegion }: ResolveAccountProps): Promise<ResolvedAccount> {
  const client = new STS({
    region: awsRegion,
    credentials: defaultProvider({ profile: awsProfile }),
  });

  const result = await client.getCallerIdentity({});
  const [, awsPartition] = result.Arn!.split(':'); // detect AWS partition from the users arn
  return { awsAccountId: result.Account!, awsPartition };
}
