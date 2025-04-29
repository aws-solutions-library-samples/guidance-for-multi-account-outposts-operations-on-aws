/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const sensitiveFieldsMasked = (message: { [x: string]: string }, regularFieldKey: string) => ({
  'x-amz-security-token': '****',
  user: '****',
  accessKey: '****',
  password: '****',
  [regularFieldKey]: message[regularFieldKey],
});

export const regularFieldKey = 'foo';
