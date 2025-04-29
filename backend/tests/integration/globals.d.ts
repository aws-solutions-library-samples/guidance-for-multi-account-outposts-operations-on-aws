/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable no-var,vars-on-top */
import { ApplicationConfig } from '@amzn/ee-config';
import { ResourceManager } from './lib/framework';
import { SamlSessionFactory } from './lib/framework/session-factories/saml/saml-session-factory';

/**
 * These global variables are defined by the `globalSetup` and `globalTeardown` functions.
 */
export declare global {
  var sessionFactory: SamlSessionFactory;

  var stageConfig: ApplicationConfig;

  var resourceManager: ResourceManager;
}
