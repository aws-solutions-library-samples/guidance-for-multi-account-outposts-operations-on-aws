/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SuperAgentTest } from 'supertest';

import { Resource } from '../models/resource';
import { ResourceManager, ResourceType } from '../models/resource-manager';

type CleanupTask = () => Promise<void>;

/**
 * A simple resource manager. Clean up all resources created at the end of the test run.
 */
export class SimpleResourceManager implements ResourceManager {
  private cleanupTasks: CleanupTask[] = [];

  /**
   * Create a tracked resource.
   *
   * @param cls The Resource Class
   * @param session The session to use for API communication
   * @param fields The constructor parameters for the Resource creation
   * @returns Tracked resource
   */
  async create<T, R extends Resource<T> = Resource<T>>(
    cls: ResourceType<R>,
    session: SuperAgentTest,
    fields: Partial<T>,
  ): Promise<R> {
    // eslint-disable-next-line new-cap
    const resource = await new cls(session).create(fields);

    this.cleanupTasks.push(() => resource.delete());

    return resource;
  }

  /**
   * Cleans up all resources.
   *
   * Automatically called by the fixture at the end of a test run.
   */
  async cleanup(): Promise<void> {
    for (const task of this.cleanupTasks.reverse()) {
      await task();
    }
  }
}
