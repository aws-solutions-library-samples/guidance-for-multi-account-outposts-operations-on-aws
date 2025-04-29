/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig, getStageConfig } from '@amzn/ee-config';
import chalk from 'chalk';
import figlet from 'figlet';
import { userInfo } from 'os';

import { logger } from './logger';

export function writeStageBanner(config: ApplicationConfig) {
  logger.log(figlet.textSync(`${config.solutionName}`, { font: 'Standard' }));
  logger.info(`Solution ${chalk.blueBright(config.solutionName)}/${chalk.blueBright(config.envName)}\n`);
}

export const resolveStageName = (stage?: string) => stage ?? userInfo().username;

export function getConfig(stage?: string): ApplicationConfig {
  const safeStage = resolveStageName(stage);
  return getStageConfig(safeStage);
}
