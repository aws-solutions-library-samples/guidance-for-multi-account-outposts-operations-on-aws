/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { displayCfnOutputs } from '../util/cfn-output';
import { saveQualifierToContext } from '../util/save-qualifier-to-context';
import { getConfig, writeStageBanner } from '../util/stage-utils';

export async function showSolutionInfo({ stage }: { stage?: string }) {
  const config = getConfig(stage);
  writeStageBanner(config);
  saveQualifierToContext(config);

  await showInfo(config);
}

export async function showInfo(props: { awsProfile: string; awsRegion: string; namespace: string }) {
  await displayCfnOutputs({
    awsProfile: props.awsProfile,
    awsRegion: props.awsRegion,
    outputs: [
      {
        stackName: `${props.namespace}-api`,
        variableName: 'ApiUrl',
        description: 'API Endpoint',
      },
      {
        stackName: `${props.namespace}-api`,
        variableName: 'WebUrl',
        description: 'Web URL',
      },
      {
        description: 'SAML ACS URL',
        stackName: `${props.namespace}-api`,
        variableName: 'ApiUrl',
        mapReturnedValue: (value) => `${value}api/auth/saml/ac`,
      },
      {
        description: 'SAML audience',
        value: 'ee-outposts-prototype',
      },
    ],
  });
}
