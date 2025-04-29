/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SSM } from '@aws-sdk/client-ssm';
import { defaultProvider } from '@aws-sdk/credential-provider-node';

/**
 * Fetches a parameter from SSM
 */
export async function getParameter(props: { awsRegion: string; awsProfile: string; name: string }) {
  const ssm = new SSM({ region: props.awsRegion, credentials: defaultProvider({ profile: props.awsProfile }) });
  const response = await ssm.getParameter({ Name: props.name, WithDecryption: true });
  return response.Parameter?.Value;
}

/**
 * Pushes a parameter into SSM, overwrites existing
 */
export async function putParameter(props: {
  awsRegion: string;
  awsProfile: string;
  name: string;
  value: string;
  overwrite?: boolean;
}) {
  const ssm = new SSM({ region: props.awsRegion, credentials: defaultProvider({ profile: props.awsProfile }) });
  const response = await ssm.putParameter({
    Name: props.name,
    Value: props.value,
    Type: 'SecureString',
    Overwrite: props.overwrite,
  });
  return { version: response.Version };
}
