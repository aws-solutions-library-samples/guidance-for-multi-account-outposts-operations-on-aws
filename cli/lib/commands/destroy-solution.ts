/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import * as path from 'path';
import { runCommand } from '../util/run-command';
import { getConfig, writeStageBanner } from '../util/stage-utils';
import { saveQualifierToContext } from '../util/save-qualifier-to-context';

const infraDir = path.join(__dirname, '/../../../infra');

export async function destroySolution({ stage }: { stage?: string }) {
  const config = getConfig(stage);
  writeStageBanner(config);
  saveQualifierToContext(config);

  const args = ['cdk', 'destroy', `${config.namespace}/*`, '--toolkit-stack-name', `${config.namespace}-toolkit`];

  await runCommand({
    silent: true,
    env: {
      AWS_REGION: config.awsRegion,
      AWS_PROFILE: config.awsProfile,
      ...(stage ? { STAGE: stage } : {}),
    },
    command: 'pnpm',
    args,
    cwd: infraDir,
  });
}
