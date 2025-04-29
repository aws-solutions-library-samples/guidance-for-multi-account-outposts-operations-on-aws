/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import * as crypto from 'crypto';

// https://github.com/aws/aws-cdk/blob/master/packages/%40aws-cdk/core/lib/private/uniqueid.ts

const hashLength = 8;

export const makeUniqueId = (components: string[], maxLength = 78): string => {
  const hash = pathHash(components);
  const human = components
    .join('')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, maxLength - hashLength);
  return human + hash;
};

const pathHash = (components: string[]): string => {
  const md5 = crypto.createHash('md5').update(components.join('/')).digest('hex');
  return md5.slice(0, hashLength).toUpperCase();
};
