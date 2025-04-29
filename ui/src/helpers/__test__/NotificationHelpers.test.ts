/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import toastr from 'toastr';
import { it, fc } from '@fast-check/jest';
import {
  displayError,
  displayWarning,
  displaySuccess,
  toasterErrorOptions,
  toasterSuccessOptions,
  toNotificationMessage,
} from '../NotificationHelpers';

describe('NotificationHelpers', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const testDisplayFunction = (msg: string, error: Error, timeOut: number, level: any) => {
    const toastrSpy = jest.spyOn(toastr, level).mockImplementation();
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    const isError = level === 'error';
    const displayFunction = isError ? displayError : displayWarning;

    displayFunction(msg, error, timeOut);

    expect(toastrSpy).toHaveBeenCalledWith(
      toNotificationMessage(msg, error),
      isError ? 'We have a problem!' : 'Warning!',
      {
        ...toasterErrorOptions,
        timeOut: expect.any(Number),
      },
    );
    expect(consoleSpy).toHaveBeenCalledWith(msg, error);
  };

  describe('displayError', () => {
    it.prop([fc.lorem(), fc.lorem(), fc.integer()])('displays error string correctly', (msg, error, timeOut) =>
      testDisplayFunction(msg, new Error(error), timeOut, 'error'),
    );
  });

  describe('displayWarning', () => {
    it.prop([fc.lorem(), fc.lorem(), fc.integer()])('displays warning string correctly', (msg, error, timeOut) =>
      testDisplayFunction(msg, new Error(error), timeOut, 'warning'),
    );
  });

  describe('displaySuccess', () => {
    it.prop([fc.lorem(), fc.lorem()])('displays success correctly', (msg, title) => {
      const toastrSpy = jest.spyOn(toastr, 'success');
      displaySuccess(msg, title);
      expect(toastrSpy).toHaveBeenCalledWith(toNotificationMessage(msg), title, toasterSuccessOptions);
    });
  });
});
