/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * A trackable CRUD Resource.
 *
 * Implement this interface to make your resource trackable by a ResourceManager.
 */
export interface Resource<T> {
  create(fields: Partial<T>): Promise<this>;
  delete(): Promise<void>;
}
