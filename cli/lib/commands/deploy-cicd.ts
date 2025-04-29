/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import * as path from 'path';
import { bootstrap } from '../util/bootstrap';
import { runCommand } from '../util/run-command';
import { getConfig, writeStageBanner } from '../util/stage-utils';
import { saveQualifierToContext } from '../util/save-qualifier-to-context';

const infraDir = path.join(__dirname, '/../../../infra');

export async function deployCicd({ stage }: { stage?: string }) {
  const config = getConfig(stage);
  writeStageBanner(config);
  saveQualifierToContext(config);

  if (
    !config.cicdTargetAwsAccount ||
    !config.cicdPipelineAwsAccount ||
    !config.cicdAwsProfile ||
    !config.cicdAwsRegion
  ) {
    throw new Error(
      'Your CICD configuration is incomplete! Please supply [cicdTargetAwsAccount], [cicdPipelineAwsAccount], [cicdAwsProfile] and [cicdAwsRegion]!',
    );
  }

  await bootstrap({
    awsProfile: config.cicdAwsProfile,
    awsRegion: config.cicdAwsRegion,
    envName: config.envName,
    namespace: config.namespace,
    solutionName: config.solutionName,
  });

  const args = [
    'cdk',
    'deploy',
    `${config.namespace}-cicd`,
    '--require-approval',
    'never',
    '--toolkit-stack-name',
    `${config.namespace}-toolkit`,
  ];

  await runCommand({
    silent: true,
    env: {
      AWS_REGION: config.cicdAwsRegion,
      AWS_PROFILE: config.cicdAwsProfile,
      ...(stage ? { STAGE: stage } : {}),
    },
    command: 'pnpm',
    args,
    cwd: infraDir,
  });
}
