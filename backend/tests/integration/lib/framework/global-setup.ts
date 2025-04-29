/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { getStageConfig } from '@amzn/ee-config';
import { SimpleResourceManager } from './resource-manager/simple-resource-manager';
import { SamlSessionFactory } from './session-factories/saml/saml-session-factory';

const globalSetup = async () => {
  global.stageConfig = getStageConfig(); // use env variable STAGE to switch the stage

  const apiStack = `${stageConfig.namespace}-api`;

  global.sessionFactory = await SamlSessionFactory.create({
    awsProfile: stageConfig.awsProfile,
    awsRegion: stageConfig.awsRegion,
    namespace: stageConfig.namespace,
    apiEndpoint: { stackName: apiStack, outputName: 'ApiUrl' },
    apiHttpEndpoint: { stackName: apiStack, outputName: 'ApiUrl', map: (value) => value.replaceAll('https:', 'http:') },
  });

  global.resourceManager = new SimpleResourceManager();
};

export default globalSetup;
