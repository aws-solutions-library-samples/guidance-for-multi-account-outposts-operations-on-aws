/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable no-console */
import isError from 'lodash/isError';
import isEmpty from 'lodash/isEmpty';
import toastr from 'toastr';

type ToastrOptions = typeof toastr.options;

type NotificationMessage = string | (Error & { friendly?: string });
type NotificationMessageOrMessages = NotificationMessage | NotificationMessage[];

export const toasterErrorOptions: ToastrOptions = {
  closeButton: true,
  debug: false,
  newestOnTop: true,
  progressBar: true,
  positionClass: 'toast-top-right',
  preventDuplicates: true,
  timeOut: 20000,
  extendedTimeOut: 50000,
};

export const toasterWarningOptions: ToastrOptions = {
  closeButton: true,
  debug: false,
  newestOnTop: true,
  progressBar: true,
  positionClass: 'toast-top-right',
  preventDuplicates: true,
  timeOut: 20000,
  extendedTimeOut: 50000,
};

export const toasterSuccessOptions: ToastrOptions = {
  closeButton: true,
  debug: false,
  newestOnTop: true,
  progressBar: true,
  positionClass: 'toast-top-right',
  preventDuplicates: true,
  timeOut: 3000,
  extendedTimeOut: 10000,
};

export function displayError(msg: NotificationMessageOrMessages, error?: Error, timeOut = 20000): void {
  toastr.error(toNotificationMessage(msg, error), 'We have a problem!', { ...toasterErrorOptions, timeOut });
  if (error) console.error(msg, error);
  if (isError(msg)) console.error(msg);
}

export function displayWarning(msg: NotificationMessageOrMessages, error?: Error, timeOut = 20000): void {
  toastr.warning(toNotificationMessage(msg, error), 'Warning!', { ...toasterWarningOptions, timeOut });
  if (error) console.error(msg, error);
  if (isError(msg)) console.error(msg);
}

export function displaySuccess(msg: NotificationMessageOrMessages, title = 'Submitted!'): void {
  toastr.success(toNotificationMessage(msg), title, toasterSuccessOptions);
}

export function toNotificationMessage(msg: NotificationMessageOrMessages, error?: Error) {
  if (isError(msg)) {
    return `${msg.message || msg.friendly} <br/>&nbsp;`;
  }

  if (isError(error)) {
    return `${msg} - ${error.message} <br/>&nbsp;`;
  }

  if (Array.isArray(msg)) {
    if (msg.length === 0) {
      return 'Unknown error <br/>&nbsp;';
    }
    if (msg.length === 1) {
      return `${msg[0]}<br/>&nbsp;`;
    }
    const result: string[] = [];
    result.push('<br/>');
    result.push('<ul>');
    msg.forEach((message) => {
      result.push(`<li style="margin-left: -20px;">${message}</li>`);
    });
    result.push('</ul><br/>&nbsp;');

    return result.join('');
  }

  if (isEmpty(msg)) return 'Unknown error <br/>&nbsp;';

  return `${msg} <br/>&nbsp;`;
}
