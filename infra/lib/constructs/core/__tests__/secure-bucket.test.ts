/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, test } from '@jest/globals';
import { App, CfnElement, Stack } from 'aws-cdk-lib';
import { Capture, Template } from 'aws-cdk-lib/assertions';
import { Key } from 'aws-cdk-lib/aws-kms';
import { ObjectOwnership } from 'aws-cdk-lib/aws-s3';

import { SecureBucket } from '../secure-bucket';

describe('SecureBucket', () => {
  test('Has KMS encryption and S3 Bucket Key enabled', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    const secureBucket = new SecureBucket(stack, 'TestSecureBucket');

    const encryptionKey = secureBucket.encryptionKey;
    const keyId = stack.getLogicalId(encryptionKey?.node.defaultChild as CfnElement);

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::S3::Bucket', {
      BucketEncryption: {
        ServerSideEncryptionConfiguration: [
          {
            BucketKeyEnabled: true,
            ServerSideEncryptionByDefault: {
              KMSMasterKeyID: {
                'Fn::GetAtt': [keyId, 'Arn'],
              },
              SSEAlgorithm: 'aws:kms',
            },
          },
        ],
      },
    });
  });

  test('Block public access', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new SecureBucket(stack, 'TestSecureBucket');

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

  test('Encryption key is used when a key is provided', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    const encryptionKey = new Key(stack, 'TestKey');
    const keyId = stack.getLogicalId(encryptionKey.node.defaultChild as CfnElement);

    new SecureBucket(stack, 'TestSecureBucket', {
      encryptionKey,
    });

    const template = Template.fromStack(stack);

    template.resourceCountIs('AWS::KMS::Key', 1);
    template.hasResourceProperties('AWS::S3::Bucket', {
      BucketEncryption: {
        ServerSideEncryptionConfiguration: [
          {
            ServerSideEncryptionByDefault: {
              KMSMasterKeyID: {
                'Fn::GetAtt': [keyId, 'Arn'],
              },
              SSEAlgorithm: 'aws:kms',
            },
          },
        ],
      },
    });
  });

  test('Creates ResourcePolicies', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new SecureBucket(stack, 'TestSecureBucket');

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
          Action: 's3:*',
          Condition: { Bool: { 'aws:SecureTransport': 'false' } },
          Effect: 'Deny',
          Principal: { AWS: '*' },
          Resource: [
            { 'Fn::GetAtt': [expect.stringContaining('TestSecureBucket'), 'Arn'] },
            { 'Fn::Join': ['', [{ 'Fn::GetAtt': [expect.stringContaining('TestSecureBucket'), 'Arn'] }, '/*']] },
          ],
        },
        {
          Sid: expect.any(String),
          Action: 's3:*',
          Condition: { StringNotEquals: { 's3:signatureversion': ['AWS4-HMAC-SHA256', 'AWS4-ECDSA-P256-SHA256'] } },
          Effect: 'Deny',
          NotPrincipal: { Service: 's3.amazonaws.com' },
          Resource: [
            { 'Fn::GetAtt': [expect.stringContaining('TestSecureBucket'), 'Arn'] },
            { 'Fn::Join': ['', [{ 'Fn::GetAtt': [expect.stringContaining('TestSecureBucket'), 'Arn'] }, '/*']] },
          ],
        },
      ]),
    );
  });

  test('Object ownership is bucket owner by default', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new SecureBucket(stack, 'TestSecureBucket');

    const template = Template.fromStack(stack);

    new Capture();

    template.hasResourceProperties('AWS::S3::Bucket', {
      OwnershipControls: {
        Rules: [
          {
            ObjectOwnership: 'BucketOwnerEnforced',
          },
        ],
      },
    });
  });

  test('Object ownership can be set', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new SecureBucket(stack, 'TestSecureBucket', { objectOwnership: ObjectOwnership.OBJECT_WRITER });

    const template = Template.fromStack(stack);

    new Capture();

    template.hasResourceProperties('AWS::S3::Bucket', {
      OwnershipControls: {
        Rules: [
          {
            ObjectOwnership: 'ObjectWriter',
          },
        ],
      },
    });
  });
});
