/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * Convert a S3 URI into an aws sdk friendly format.
 *
 * @param s3Uri The URI. For example `s3://myBucket/folder/file.txt`
 */
export function parseS3Uri(props: { s3Uri: string }): { Bucket: string; Key: string } {
  const tok = props.s3Uri.split('/');
  const Bucket = tok[2];
  const Key = tok.slice(3).join('/');
  return { Bucket, Key };
}
