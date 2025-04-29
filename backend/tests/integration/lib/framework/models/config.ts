/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export type ConfigPlainValue = string;

export type ConfigMapFunction = (value: string) => string;

export type ConfigStackValue = {
  stackName: string;
  outputName: string;
  map?: ConfigMapFunction;
};

export type ConfigValue = ConfigPlainValue | ConfigStackValue;

export interface ResolvableConfig {
  awsRegion: string;
  awsProfile: string;
}

/**
 * The resolved version of a config. All references to CloudFormation Outputs are resolved to strings.
 */
export type ResolvedConfig<T> = {
  [key in keyof T]: ConfigPlainValue;
};

export function isPlainValue(value: ConfigValue): value is ConfigPlainValue {
  return typeof value !== 'object';
}
