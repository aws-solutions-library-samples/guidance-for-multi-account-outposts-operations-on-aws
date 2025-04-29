/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { NagRuleCompliance } from 'cdk-nag';
import { CfnResource } from 'aws-cdk-lib';
import { CfnTable } from 'aws-cdk-lib/aws-dynamodb';

interface SSESpecification {
  sseType?: string;
  sseEnabled?: boolean;
}

export function dynamoDbCmkEncrypted(node: CfnResource): NagRuleCompliance {
  if (node instanceof CfnTable) {
    const sseSpecification = node.sseSpecification as SSESpecification;
    if (sseSpecification?.sseType === 'KMS' && sseSpecification.sseEnabled) {
      return NagRuleCompliance.COMPLIANT;
    }
    return NagRuleCompliance.NON_COMPLIANT;
  }
  return NagRuleCompliance.NOT_APPLICABLE;
}
