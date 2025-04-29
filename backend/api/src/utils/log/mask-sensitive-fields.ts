/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export class MaskSensitiveFields {
  private readonly fieldsToMask: string[];

  constructor(fieldsToMask?: string[]) {
    this.fieldsToMask = fieldsToMask ?? ['x-amz-security-token', 'user', 'accessKey', 'password'];
  }

  maskDeep<T>(message: string | object): T {
    const seen = new WeakSet();

    const mask = (obj: any): any => {
      if (obj === null || obj === undefined) {
        return obj;
      }
      if (Array.isArray(obj)) {
        return obj.map(mask);
      }

      if (typeof obj === 'object') {
        if (seen.has(obj)) {
          return '[circular]';
        }
        seen.add(obj);

        return Object.keys(obj).reduce(
          (result, key) => ({
            ...(result as any),
            [key]: this.fieldsToMask.includes(key) ? '****' : mask(obj[key]),
          }),
          {},
        );
      }

      return obj;
    };

    if (typeof message === 'object') {
      return mask(message);
    }

    try {
      const messageJson = JSON.parse(message);
      return JSON.stringify(mask(messageJson)) as unknown as T;
    } catch {
      // ignore
    }
    return message as unknown as T;
  }
}
