/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SuperAgentTest } from 'supertest';

import { SessionFactory } from './session-factory';

/**
 * A Session Factory with functionality to create plain Cognito Users
 */

export interface CognitoUserSessionFactory extends SessionFactory {
  /**
   * Returns an active session for a user only active in Cognito.
   * No user metadata in DynamoDB since it's not created via solution API.
   */
  plainCognitoUser(props: { cognitoAttributes?: Record<string, string>; roles?: string[] }): Promise<SuperAgentTest>;
}
