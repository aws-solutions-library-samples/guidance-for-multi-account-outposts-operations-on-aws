/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { type ListResult } from './list-result';

export type Pagination<T> = { maxItems?: number; nextToken?: T };
export type Paginator<Item = unknown> = (params: Pagination<never>) => Promise<ListResult<Item>>;
