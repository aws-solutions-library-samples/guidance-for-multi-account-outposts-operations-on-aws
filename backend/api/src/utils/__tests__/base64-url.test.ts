/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it } from '@jest/globals';

import { decodeBase64, encodeBase64 } from '../base64-url';

describe(`base64-url`, () => {
  describe(`encodeBase64`, () => {
    it(`successfully returns a Buffer encoded in Base64`, () => {
      const base64DataToEncode = 'test';
      const base64DataEncoded = 'dGVzdA';
      expect(encodeBase64(base64DataToEncode)).toEqual(base64DataEncoded);
    });
  });

  describe(`decodeBase64`, () => {
    it(`successfully returns a string decoded from Base64`, () => {
      const base64DataToDecode = 'dGVzdGRhdGE=';
      const base64DataDecoded = 'testdata';
      expect(decodeBase64(base64DataToDecode)).toEqual(base64DataDecoded);
    });
  });
});
