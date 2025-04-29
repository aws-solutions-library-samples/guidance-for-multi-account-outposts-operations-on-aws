/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ConfigValue, isPlainValue, ResolvableConfig, ResolvedConfig } from '../models/config';
import { getStackOutputValue } from './cfn-utils';

/**
 * Resolves a config that may have CloudFormation output references.
 */
export async function resolveConfig<T extends ResolvableConfig>(config: T): Promise<ResolvedConfig<T>> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(config as unknown as Record<string, ConfigValue>)) {
    if (isPlainValue(value)) {
      result[key] = value;
    } else {
      const cloudFormationResult = await getStackOutputValue({
        awsRegion: config.awsRegion,
        awsProfile: config.awsProfile,
        stackName: value.stackName,
        keyName: value.outputName,
      });
      const mapFn = value.map ?? ((v: string) => v);
      result[key] = mapFn(cloudFormationResult);
    }
  }
  return result as ResolvedConfig<T>;
}
