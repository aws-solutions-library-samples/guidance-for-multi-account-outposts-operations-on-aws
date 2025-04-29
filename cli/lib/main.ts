/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import 'regenerator-runtime/runtime';

import { hideBin } from 'yargs/helpers';
import yargs from 'yargs/yargs';

import { deployCicd } from './commands/deploy-cicd';
import { deploySolution } from './commands/deploy-solution';
import { destroySolution } from './commands/destroy-solution';
import { showSolutionInfo } from './commands/show-solution-info';
import { synthSolution } from './commands/synth-solution';
import { diffSolution } from './commands/diff-solution';
import { logger } from './util/logger';

async function main() {
  return yargs(hideBin(process.argv))
    .scriptName('cli')
    .exitProcess(false)
    .option('stage', {
      alias: 's',
      type: 'string',
      desc: 'The deployment stage, defaults to the current user name',
    })
    .command(
      ['deploy-solution', 'deploy'],
      'Deploys the entire solution',
      (yargs) =>
        yargs.option('fast', {
          type: 'boolean',
          default: false,
          desc: 'Faster CDK deployment (but not as reliable)',
        }),
      deploySolution,
    )
    .command(
      ['show-solution-info', 'info'],
      'Displays information about the solution',
      (yargs) => yargs,
      showSolutionInfo,
    )
    .command(['deploy-cicd'], 'Deploys the CICD pipeline', (yargs) => yargs, deployCicd)
    .command(['synth-solution', 'synth'], 'Runs a CDK synth', (yargs) => yargs, synthSolution)
    .command(['destroy-solution', 'destroy'], 'Tears down the solution', (yargs) => yargs, destroySolution)
    .command(['diff-solution', 'diff'], 'Runs a CDK diff', (yargs) => yargs, diffSolution)
    .demandCommand()
    .strict().argv;
}

main().catch((e) => logger.error(e));
