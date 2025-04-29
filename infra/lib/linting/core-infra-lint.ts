/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CfnResource } from 'aws-cdk-lib';
import { NagMessageLevel, NagPack, NagPackProps } from 'cdk-nag';
import { IConstruct } from 'constructs';

import { dynamodb } from './rules';

export class CoreInfraLint extends NagPack {
  constructor(props?: NagPackProps) {
    super(props);
    this.packName = 'Core';
  }

  public visit(node: IConstruct): void {
    // checkers
    if (node instanceof CfnResource) {
      this.applyRule({
        info: 'Table is not encrypted with a CMK.',
        explanation: 'Table should be encrypted with a CMK.',
        level: NagMessageLevel.ERROR,
        rule: dynamodb.dynamoDbCmkEncrypted,
        ruleSuffixOverride: 'DDB1',
        node,
      });
    }
  }
}
