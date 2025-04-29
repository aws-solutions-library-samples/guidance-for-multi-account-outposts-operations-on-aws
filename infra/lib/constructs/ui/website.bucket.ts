/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { RemovalPolicy } from 'aws-cdk-lib';
import { BucketProps, IBucket } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import { SecureBucket } from '../core/secure-bucket';

export interface WebsiteBucketProps extends BucketProps {
  /**
   * Enable direct S3 static website hosting
   *
   * @default false
   */
  enableS3Hosting?: boolean;

  /**
   * Bucket that will receive access logs. The prefix is `website-logs/`.
   */
  loggingBucket: IBucket;
}

/**
 * A bucket designed to hold a static website.
 */
export class WebsiteBucket extends SecureBucket {
  constructor(scope: Construct, id: string, props: WebsiteBucketProps) {
    const hostingOpts: Partial<BucketProps> = props.enableS3Hosting
      ? {
          websiteIndexDocument: 'index.html',
          websiteErrorDocument: 'index.html',
        }
      : {};
    super(scope, id, {
      ...props,
      ...hostingOpts,
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      serverAccessLogsBucket: props.loggingBucket,
      serverAccessLogsPrefix: 'website-logs/',
    });
  }
}
