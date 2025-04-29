/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { RemovalPolicy } from 'aws-cdk-lib';
import { AttributeType, Billing, TableEncryptionV2, TableV2 } from 'aws-cdk-lib/aws-dynamodb';
import { IKey } from 'aws-cdk-lib/aws-kms';
import { Construct } from 'constructs';

export interface RevokedAccessTableProps {
  dbPrefix: string;
  dynamoDbKmsKey: IKey;
}

/**
 * Table that stores access tokens that have been revoked.
 * This table is only created in IMMEDIATE Lockout mode.
 */
export class RevokedAccessTable extends TableV2 {
  constructor(scope: Construct, id: string, props: RevokedAccessTableProps) {
    super(scope, id, {
      billing: Billing.onDemand(),
      removalPolicy: RemovalPolicy.DESTROY,
      encryption: TableEncryptionV2.customerManagedKey(props.dynamoDbKmsKey),
      tableName: `${props.dbPrefix}-RevokedAccess`,
      partitionKey: { name: 'username', type: AttributeType.STRING },
      sortKey: { name: 'sig', type: AttributeType.STRING },
      timeToLiveAttribute: 'ttl',
    });
  }
}
