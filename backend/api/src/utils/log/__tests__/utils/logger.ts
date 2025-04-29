/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export type LogFunctionName = 'log' | 'error' | 'warn' | 'debug' | 'verbose';
export const LogFunctionNames: LogFunctionName[] = ['log', 'error', 'warn', 'debug', 'verbose'];
export const getLoggerFunctionName = (logFunctionName: LogFunctionName) => {
  switch (logFunctionName) {
    case 'log':
      return 'info';
    case 'verbose':
      return 'debug';
    default:
      return logFunctionName;
  }
};
