/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable global-require */
/* eslint-disable import/no-dynamic-require */
/* eslint-disable @typescript-eslint/no-var-requires */
import { userInfo } from 'os';
import { dirname, join } from 'path';

import { ApplicationConfig } from './models/application.config';

interface ModuleNotFoundError {
  code: 'MODULE_NOT_FOUND';
}

export function getStageConfig(stage?: string): ApplicationConfig {
  const envName = stage ?? (process.env.STAGE || userInfo().username);
  try {
    const stageConfig = require(`./stages/${envName}`);
    return new ApplicationConfig({ ...stageConfig.default, envName });
  } catch (error) {
    if ((error as ModuleNotFoundError).code === 'MODULE_NOT_FOUND') {
      const expectedName = join(dirname(__filename), `./stages/${envName}.ts`);
      throw new Error(`Stage file not found at [${expectedName}]. Does it exist?`);
    }
    throw error;
  }
}

export { OutpostConfig } from './models/outpost.config';
export { ApplicationConfig };
