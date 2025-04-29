/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, test } from '@jest/globals';
import { App, Stack } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { Bucket } from 'aws-cdk-lib/aws-s3';

import { WebsiteBucket } from '../website.bucket';

describe('WebsiteBucket', () => {
  test('Has access logging enabled', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    const loggingBucket = new Bucket(stack, 'LoggingBucket');

    new WebsiteBucket(stack, 'TestWebsiteBucket', {
      loggingBucket,
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::S3::Bucket', {
      LoggingConfiguration: {
        DestinationBucketName: {
          Ref: Match.anyValue(),
        },
        LogFilePrefix: 'website-logs/',
      },
    });
  });

  test('Block public access', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    const loggingBucket = new Bucket(stack, 'LoggingBucket');

    new WebsiteBucket(stack, 'TestWebsiteBucket', {
      loggingBucket,
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::S3::Bucket', {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
    });
  });

  test('Has html docs set when configured', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    const loggingBucket = new Bucket(stack, 'LoggingBucket');

    new WebsiteBucket(stack, 'TestWebsiteBucket', {
      loggingBucket,
      enableS3Hosting: true,
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::S3::Bucket', {
      WebsiteConfiguration: {
        ErrorDocument: 'index.html',
        IndexDocument: 'index.html',
      },
    });
  });

  test('Has html docs not set when not configured', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    const loggingBucket = new Bucket(stack, 'LoggingBucket');

    new WebsiteBucket(stack, 'TestWebsiteBucket', {
      loggingBucket,
    });

    const template = Template.fromStack(stack);

    template.resourcePropertiesCountIs(
      'AWS::S3::Bucket',
      {
        WebsiteConfiguration: {
          ErrorDocument: 'index.html',
          IndexDocument: 'index.html',
        },
      },
      0,
    );
  });

  test('Bucket is destroyed on tear-down as it only contains artifacts', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    const loggingBucket = new Bucket(stack, 'LoggingBucket');

    new WebsiteBucket(stack, 'TestWebsiteBucket', {
      loggingBucket,
    });

    const template = Template.fromStack(stack);

    template.hasResource('AWS::S3::Bucket', {
      UpdateReplacePolicy: 'Delete',
      DeletionPolicy: 'Delete',
    });

    template.hasResource('Custom::S3AutoDeleteObjects', {}); // CDK auto delete
  });
});
