/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * A generic session factory with minimal functionality
 */
export interface SessionFactory {
  /**
   * Cleanup function called by `Fixture` to clean up any resources created by this SessionFactory
   */
  cleanup(): Promise<void>;
}
