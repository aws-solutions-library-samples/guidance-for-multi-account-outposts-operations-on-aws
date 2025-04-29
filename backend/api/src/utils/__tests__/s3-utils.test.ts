/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it } from '@jest/globals';
import { parseS3Uri } from '../s3-utils';

describe('s3-utils', () => {
  describe('parseS3Uri', () => {
    it('returns bucket name and key from S3 URI', () => {
      const s3Uri = 's3://myBucket/folder/file.txt';
      expect(parseS3Uri({ s3Uri })).toEqual({
        Bucket: 'myBucket',
        Key: 'folder/file.txt',
      });
    });
  });
});
