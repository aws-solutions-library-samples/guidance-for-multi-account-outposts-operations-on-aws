/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ClassConstructor } from 'class-transformer';

import { loadEnvConfig } from './load-env-config';

export const configEnvLoader =
  <T extends object>(cls: ClassConstructor<T>) =>
  () =>
    loadEnvConfig(cls);
