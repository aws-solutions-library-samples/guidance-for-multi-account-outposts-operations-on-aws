/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import path from 'path';
import fs from 'fs';
import { cdkQualifier } from './cdk-qualifier';

const infraDir = path.resolve(__dirname, '../../../infra');

type CdkContext = Record<string, unknown>;

export function saveQualifierToContext(config: { envName: string; solutionName: string }) {
  const qualifier = cdkQualifier(`${config.envName}-${config.solutionName}`);
  const cdkJsonFileName = path.join(infraDir, 'cdk.context.json');
  let cdkJson: CdkContext = {};
  try {
    cdkJson = JSON.parse(fs.readFileSync(cdkJsonFileName, { encoding: 'utf-8' }));
  } catch (e) {
    if ((e as { code: string }).code === 'ENOENT') {
      // The file doesn't exist yet. No problem.
    } else {
      throw e;
    }
  }
  cdkJson['@aws-cdk/core:bootstrapQualifier'] = qualifier;
  fs.writeFileSync(cdkJsonFileName, JSON.stringify(cdkJson, undefined, 2));
}
