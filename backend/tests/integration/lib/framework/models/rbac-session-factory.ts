/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SuperAgentTest } from 'supertest';

import { SessionFactory } from './session-factory';

/**
 * A Session Factory with functionality for Role-based Access Control
 */
export interface RbacSessionFactory extends SessionFactory {
  /**
   * Returns the default admin session.
   */
  admin(): Promise<SuperAgentTest>;

  /**
   * Returns an unauthenticated (=public) session.
   */
  unauthenticated(): Promise<SuperAgentTest>;

  /**
   * Returns a session for a user with the given roles.
   */
  user(props: { roles: string[] }): Promise<SuperAgentTest>;

  /**
   * Returns an array of sessions that have been tampered with.
   */
  tampered(): Promise<SuperAgentTest[]>;

  /**
   * Returns an array of sessions that have a manipulates JWT.
   */
  tamperedToken(): Promise<SuperAgentTest[]>;

  /**
   * Returns an array of sessions that have invalid or missing CSRF tokens.
   */
  tamperedCsrf(): Promise<SuperAgentTest[]>;
}
