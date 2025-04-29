/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import * as path from 'path';

import { tenantCloudFormationExecPolicy } from '../cf-exec-policy/tenant-cf-exec-policy';
import { bootstrap } from '../util/bootstrap';
import { logger } from '../util/logger';
import { resolveAwsAccount } from '../util/resolve-account';
import { runCommand } from '../util/run-command';
import { saveQualifierToContext } from '../util/save-qualifier-to-context';
import { getConfig, writeStageBanner } from '../util/stage-utils';
import { showInfo } from './show-solution-info';

const infraDir = path.join(__dirname, '/../../../infra');

export async function deploySolution({ stage, fast }: { stage?: string; fast: boolean }) {
  const config = getConfig(stage);
  writeStageBanner(config);
  saveQualifierToContext(config);

  if (fast) {
    logger.warn('Fast deployment may not be as reliable. DO NOT USE IN PRODUCTION!');
  }

  const mainAccount = await resolveAwsAccount({
    awsProfile: config.awsProfile,
    awsRegion: config.awsRegion,
  });

  await bootstrap({
    awsProfile: config.awsProfile,
    awsRegion: config.awsRegion,
    envName: config.envName,
    namespace: config.namespace,
    solutionName: config.solutionName,
    bootstrapGlobalRegion: config.bootstrapGlobalRegion,
    trustedAccounts: config.cicdPipelineAwsAccount ? [config.cicdPipelineAwsAccount] : [],
  });

  await Promise.all(
    config.tenantAwsAccounts
      .map((tenantAccount) => ({
        awsProfile: tenantAccount.profile,
        awsRegion: config.awsRegion,
        envName: config.envName,
        namespace: config.namespace,
        solutionName: config.solutionName,
        bootstrapGlobalRegion: config.bootstrapGlobalRegion,
        trustedAccounts: config.cicdPipelineAwsAccount
          ? [config.cicdPipelineAwsAccount, mainAccount.awsAccountId]
          : [mainAccount.awsAccountId],
        cloudFormationExecPolicy: tenantCloudFormationExecPolicy,
      }))
      .map(bootstrap),
  );

  const args = [
    'cdk',
    'deploy',
    `${config.namespace}/*`,
    '--require-approval',
    'never',
    '--concurrency',
    '4',
    '--toolkit-stack-name',
    `${config.namespace}-toolkit`,
  ];

  if (fast) {
    args.push('--hotswap', '--method=direct');
  }

  await runCommand({
    silent: true,
    env: {
      AWS_REGION: config.awsRegion,
      AWS_PROFILE: config.awsProfile,
      STAGE: stage || config.envName,
    },
    command: 'pnpm',
    args,
    cwd: infraDir,
  });

  await showInfo(config);
}
