/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, test } from '@jest/globals';
import { App, Duration, Stack } from 'aws-cdk-lib';
import { Capture, Match, Template } from 'aws-cdk-lib/assertions';

import { LoggingBucket } from '../logging.bucket';

describe('LoggingBucket', () => {
  test('Has lifecycle config with defaults', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LoggingBucket(stack, 'TestLoggingBucket');

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::S3::Bucket', {
      LifecycleConfiguration: {
        Rules: [
          {
            ExpirationInDays: 2,
            Id: Match.anyValue(),
            Prefix: 'cloudtrail-trails/',
            Status: 'Enabled',
          },
        ],
      },
    });
  });

  test('Has lifecycle config with set values', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LoggingBucket(stack, 'TestLoggingBucket', {
      cloudTrailLogsBucketPrefix: 'testPrefix/',
      logExpiration: Duration.days(42),
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::S3::Bucket', {
      LifecycleConfiguration: {
        Rules: [
          {
            ExpirationInDays: 42,
            Id: Match.anyValue(),
            Prefix: 'testPrefix/',
            Status: 'Enabled',
          },
        ],
      },
    });
  });

  test('Configured for LogDeliveryWrite Access Control', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LoggingBucket(stack, 'TestLoggingBucket');

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::S3::Bucket', {
      AccessControl: 'LogDeliveryWrite',
    });
  });

  test('Creates ResourcePolicies', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LoggingBucket(stack, 'TestLoggingBucket');

    const template = Template.fromStack(stack);

    const statements = new Capture();

    template.hasResourceProperties('AWS::S3::BucketPolicy', {
      PolicyDocument: {
        Statement: statements,
      },
    });

    expect(statements.asArray()).toEqual(
      expect.arrayContaining([
        {
          Sid: expect.any(String),
          Action: 's3:GetBucketAcl',
          Effect: 'Allow',
          Principal: {
            Service: 'cloudtrail.amazonaws.com',
          },
          Resource: {
            'Fn::GetAtt': [expect.stringContaining('TestLoggingBucket'), 'Arn'],
          },
        },
        {
          Sid: expect.any(String),
          Action: 's3:PutObject',
          Effect: 'Allow',
          Principal: {
            Service: 'cloudtrail.amazonaws.com',
          },
          Resource: {
            'Fn::Join': [
              '',
              [{ 'Fn::GetAtt': [expect.stringContaining('TestLoggingBucket'), 'Arn'] }, '/cloudtrail-trails/*'],
            ],
          },
          Condition: { StringEquals: { 's3:x-amz-acl': 'bucket-owner-full-control' } },
        },
      ]),
    );
  });

  describe('DEV mode', () => {
    test('Bucket is destroyed', () => {
      const app = new App();
      const stack = new Stack(app, 'TestStack');

      new LoggingBucket(stack, 'TestLoggingBucket', {
        isDevelopmentEnv: true,
      });

      const template = Template.fromStack(stack);

      template.hasResource('AWS::S3::Bucket', {
        UpdateReplacePolicy: 'Delete',
        DeletionPolicy: 'Delete',
      });
    });

    test('The auto delete CR is created', () => {
      const app = new App();
      const stack = new Stack(app, 'TestStack');

      new LoggingBucket(stack, 'TestLoggingBucket', {
        isDevelopmentEnv: true,
      });

      const template = Template.fromStack(stack);

      template.resourceCountIs('Custom::S3AutoDeleteObjects', 1);
    });

    test('Server Access is NOT configured', () => {
      const app = new App();
      const stack = new Stack(app, 'TestStack');

      new LoggingBucket(stack, 'TestLoggingBucket', {
        isDevelopmentEnv: true,
      });
      const template = Template.fromStack(stack);

      template.hasResourceProperties('AWS::S3::Bucket', {
        LoggingConfiguration: Match.absent(),
      });
    });
  });

  describe('PROD mode', () => {
    test('Bucket is retained', () => {
      const app = new App();
      const stack = new Stack(app, 'TestStack');

      new LoggingBucket(stack, 'TestLoggingBucket');

      const template = Template.fromStack(stack);

      template.hasResource('AWS::S3::Bucket', {
        UpdateReplacePolicy: 'Retain',
        DeletionPolicy: 'Retain',
      });
    });

    test('The auto delete CR is NOT created', () => {
      const app = new App();
      const stack = new Stack(app, 'TestStack');

      new LoggingBucket(stack, 'TestLoggingBucket');

      const template = Template.fromStack(stack);

      template.resourceCountIs('Custom::S3AutoDeleteObjects', 0);
    });

    test('Server Access is configured', () => {
      const app = new App();
      const stack = new Stack(app, 'TestStack');

      new LoggingBucket(stack, 'TestLoggingBucket');

      const template = Template.fromStack(stack);

      template.hasResourceProperties('AWS::S3::Bucket', {
        LoggingConfiguration: {
          LogFilePrefix: 'logging-logs/',
        },
      });
    });
  });
});
