/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { PolicyDocument } from 'aws-cdk-lib/aws-iam';

import { cloudFormationExecPolicy } from '../cf-exec-policy/cf-exec-policy';
import { cdkQualifier } from './cdk-qualifier';
import { CloudFormationExecRoleHelper } from './cloudformation-exec-policy';
import { resolveAwsAccount } from './resolve-account';
import { runCommand } from './run-command';

interface BootstrapProps {
  awsProfile: string;
  awsRegion: string;
  bootstrapGlobalRegion?: boolean;
  namespace: string;
  envName: string;
  solutionName: string;
  trustedAccounts?: string[];
  cloudFormationExecPolicy?: PolicyDocument;
}

export async function bootstrap(config: BootstrapProps) {
  const account = await resolveAwsAccount({
    awsProfile: config.awsProfile,
    awsRegion: config.awsRegion,
  });

  const policy = new CloudFormationExecRoleHelper({
    awsProfile: config.awsProfile,
    awsRegion: config.awsRegion,
    namespace: config.namespace,
    cloudFormationExecutionPolicyDoc: config.cloudFormationExecPolicy ?? cloudFormationExecPolicy,
    account,
  });

  await policy.createOrUpdatePolicy();

  const args = ['cdk', 'bootstrap'];

  // bootstrap main region
  args.push(`aws://${account.awsAccountId}/${config.awsRegion}`);

  // bootstrap global region if requested
  if (config.bootstrapGlobalRegion && config.awsRegion !== 'us-east-1') {
    args.push(`aws://${account.awsAccountId}/us-east-1`);
  }

  args.push(
    '--profile',
    config.awsProfile,
    '--termination-protection',
    '--cloudformation-execution-policies',
    policy.policyArn,
    '--toolkit-stack-name',
    `${config.namespace}-toolkit`,
    '--qualifier',
    cdkQualifier(`${config.envName}-${config.solutionName}`),
  );

  if (config.trustedAccounts?.length) {
    args.push('--trust', [...config.trustedAccounts].join(','));
  }

  await runCommand({
    silent: true,
    command: 'pnpm',
    env: {
      AWS_REGION: config.awsRegion,
      AWS_PROFILE: config.awsProfile,
    },
    args,
    cwd: '.',
  });
}
