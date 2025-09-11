/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { RemovalPolicy, Stack } from 'aws-cdk-lib';
import { PolicyStatement, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { IKey, Key } from 'aws-cdk-lib/aws-kms';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { IConstruct } from 'constructs';

import { LoggingBucket } from '../constructs/core';
import { Lazy } from '../utils/lazy';

export interface CoreStackProps {
  config: ApplicationConfig;
}

export class CoreStack extends Stack {
  public readonly loggingBucket: IBucket;
  public readonly dynamoDbKmsKey: Lazy<IKey>;

  constructor(scope: IConstruct, id: string, props: CoreStackProps) {
    super(scope, id, {
      description: 'Core resources (SO9606)',
    });

    const removalPolicy = props.config.isDevelopmentEnv ? RemovalPolicy.DESTROY : RemovalPolicy.RETAIN;

    this.dynamoDbKmsKey = new Lazy(() => {
      const ddbKey = new Key(this, 'DynamoDbKmsKey', {
        alias: `${props.config.namespace}-DynamoDbKey`,
        description: 'CMK to be applied to all DynamoDB tables',
        removalPolicy,
        enableKeyRotation: true,
      });

      ddbKey.addToResourcePolicy(
        new PolicyStatement({
          sid: 'Allow use of the key in DynamoDB tables',
          principals: [new ServicePrincipal('dynamodb.amazonaws.com')],
          actions: ['kms:Encrypt', 'kms:Decrypt', 'kms:ReEncrypt*', 'kms:GenerateDataKey*', 'kms:DescribeKey'],
          resources: ['*'],
        }),
      );
      return ddbKey;
    });

    this.loggingBucket = new LoggingBucket(this, 'LoggingBucket');
  }
}
