/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export type ResourceCategoryType = {
  resourceCategory: string;
  resourceType: string;
};
export type ResourceUsed = ResourceCategoryType & { used: number };
export type ID = { id: string };
export type AccountResourceUsed = ID & { resourcesUsed: ResourceUsed[] };
