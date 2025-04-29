/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export type ListResult<T> = {
  items: T[];
  nextToken?: string;
};

export type ListParams = {
  maxItems?: number;
  nextToken?: string;
};
