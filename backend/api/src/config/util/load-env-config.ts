/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ClassConstructor, plainToClass } from 'class-transformer';
import { validateSyncForbidUnknownValues } from './validate';

export const loadEnvConfig = <T extends object>(cls: ClassConstructor<T>): T => {
  let parsedSettings;

  try {
    parsedSettings = plainToClass(cls, process.env, {
      excludeExtraneousValues: true,
      enableImplicitConversion: true,
      exposeDefaultValues: true,
    });
  } catch (e) {
    // biome-ignore lint/nursery/noConsole:
    console.error(e as string);
    throw new Error(`Failed to validate the environment against ${cls.name}.`);
  }

  const errors = validateSyncForbidUnknownValues(parsedSettings);
  if (errors.length) {
    // biome-ignore lint/nursery/noConsole:
    errors.forEach((e) => console.error(e.toString()));
    throw new Error(`Failed to validate the environment against ${cls.name}.`);
  }
  return parsedSettings;
};
