/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ITable } from 'aws-cdk-lib/aws-dynamodb';
import { NagSuppressions } from 'cdk-nag';
import { IConstruct } from 'constructs';

import { getLogicalId } from './get-logical-id';

export class NagHelper {
  static allowDynamoDbAccess(construct: IConstruct, table: ITable) {
    NagSuppressions.addResourceSuppressions(
      construct,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'DynamoDB access',
          appliesTo: [
            'Action::kms:ReEncrypt*',
            'Action::kms:GenerateDataKey*',
            `Resource::<${getLogicalId(table)}.Arn>/index/*`,
          ],
        },
      ],
      true,
    );
  }
}
