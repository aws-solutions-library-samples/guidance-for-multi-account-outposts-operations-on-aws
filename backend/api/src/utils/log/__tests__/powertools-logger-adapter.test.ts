/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Logger } from '@aws-lambda-powertools/logger';
import { fc, it } from '@fast-check/jest';
import { describe, expect, jest } from '@jest/globals';
import { Context } from 'aws-lambda';
import { PowerToolsLoggerAdapter } from '../powertools-logger-adapter';
import { optionalString, sensitiveFields } from './utils/arbitraries';
import { LogFunctionName, LogFunctionNames, getLoggerFunctionName } from './utils/logger';
import { regularFieldKey, sensitiveFieldsMasked } from './utils/mask';

describe('PowerToolsLoggerAdapter', () => {
  const logger = new Logger();
  const powerToolsLoggerAdapter = new PowerToolsLoggerAdapter(logger);

  it.prop([sensitiveFields(regularFieldKey), optionalString, fc.array(fc.anything())])(
    'logs at each level with correct parameters and masked message',
    (message, context, optionalParams) => {
      const expectCorrectLogging = (powerToolsLoggerLogFunctionName: LogFunctionName) => {
        const spy = jest.spyOn(logger, getLoggerFunctionName(powerToolsLoggerLogFunctionName));
        powerToolsLoggerAdapter[powerToolsLoggerLogFunctionName](message, context, optionalParams);
        expect(spy).toHaveBeenCalledWith(sensitiveFieldsMasked(message, regularFieldKey), { context }, optionalParams);
      };
      LogFunctionNames.forEach(expectCorrectLogging);
    },
  );

  it.prop([
    fc.record({
      callbackWaitsForEmptyEventLoop: fc.boolean(),
      functionName: fc.string(),
      functionVersion: fc.string(),
      invokedFunctionArn: fc.string(),
      memoryLimitInMB: fc.string(),
      awsRequestId: fc.string(),
      logGroupName: fc.string(),
      logStreamName: fc.string(),
      getRemainingTimeInMillis: fc.func(fc.double()),
      done: fc.func(fc.anything()),
      fail: fc.func(fc.anything()),
      succeed: fc.func(fc.anything()),
    }),
  ])('adds context correctly', (context: Context) => {
    const spy = jest.spyOn(logger, 'addContext');
    powerToolsLoggerAdapter.addContext(context);
    expect(spy).toHaveBeenCalledWith(context);
  });
});
