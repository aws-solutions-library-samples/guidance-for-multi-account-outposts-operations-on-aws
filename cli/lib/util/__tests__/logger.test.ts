/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { expect, it, jest } from '@jest/globals';
import { logger } from '../logger';

interface MethodPayload {
  message: string;
  func: (message: string) => void;
}
enum ConsoleMethod {
  Log = 'log',
  Info = 'info',
  Error = 'error',
  Warn = 'warn',
}
const methods: { [key in ConsoleMethod]: MethodPayload } = {
  log: { message: 'test message', func: logger.log },
  info: { message: 'test message', func: logger.info },
  error: { message: 'test message', func: logger.error },
  warn: { message: 'test message', func: logger.warn },
};
// eslint-disable-next-line jest/expect-expect
it.each(Object.entries(methods))(
  `successfully returns the console messages`,
  (method, { func, message }: MethodPayload) => {
    const mockedFunction = jest.spyOn(console, method as ConsoleMethod).mockImplementationOnce(() => {});
    func(message);
    expect(mockedFunction).toHaveBeenCalled();
  },
);
