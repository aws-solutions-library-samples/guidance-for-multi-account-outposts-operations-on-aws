/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable no-console */
import chalk from 'chalk';

export const logger = {
  log: (msg: string): void => console.log(msg),
  info: (msg: string): void => console.info(`ℹ️  ${msg}`),
  error: (msg: string): void => console.error(`🛑  ${chalk.red(msg)}`),
  warn: (msg: string): void => console.warn(`⚠️  ${chalk.yellow(msg)}`),
};
