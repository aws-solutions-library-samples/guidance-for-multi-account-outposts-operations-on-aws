/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CloudFormation, type DescribeStacksCommandOutput } from '@aws-sdk/client-cloudformation';
import { defaultProvider } from '@aws-sdk/credential-provider-node';

type ValidationError = { name: 'ValidationError' };

const stackCache: Record<string, DescribeStacksCommandOutput> = {};

/**
 * Gets the value of a CloudFormation stack output.
 */
export async function getStackOutputValue(props: {
  awsRegion: string;
  awsProfile: string;
  stackName: string;
  keyName: string;
}) {
  const cfn = new CloudFormation({
    region: props.awsRegion,
    credentials: defaultProvider({ profile: props.awsProfile }),
  });
  const output = await getStackOutput(cfn, props.stackName);
  return output[props.keyName];
}

async function getStackOutput(cfn: CloudFormation, stackName: string) {
  const result: Record<string, string> = {};
  try {
    if (!stackCache[stackName]) {
      stackCache[stackName] = await cfn.describeStacks({
        StackName: stackName,
      });
    }
    const output = stackCache[stackName].Stacks?.[0].Outputs ?? [];

    output.forEach(({ OutputKey, OutputValue }) => {
      if (OutputKey && OutputValue) {
        result[OutputKey] = OutputValue;
      }
    });
  } catch (e) {
    if ((e as ValidationError).name !== 'ValidationError') {
      throw e;
    }
  }
  return result;
}
