/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SuperAgentTest } from 'supertest';

import { Resource } from './resource';

export interface ResourceType<T> {
  new (session: SuperAgentTest): T;
}

/**
 * A Resource Manager
 *
 * Implement this interface and provide it to the fixture if you need a custom resource manager
 */
export interface ResourceManager {
  /**
   * Create a tracked resource.
   *
   * @param cls The Resource Class
   * @param session The session to use for API communication
   * @param fields The constructor parameters for the Resource creation
   * @returns Tracked resource
   */
  create<T, R extends Resource<T> = Resource<T>>(
    cls: ResourceType<R>,
    session: SuperAgentTest,
    fields: Partial<T>,
  ): Promise<R>;

  /**
   * Cleans up all resources.
   *
   * Automatically called by the fixture at the end of a test run.
   */
  cleanup(): Promise<void>;
}
