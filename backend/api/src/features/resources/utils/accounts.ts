/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type {
  AccountResourceThreshold,
  AccountResourceThresholdsUsed,
  AccountResourceUsed,
  ID,
  ResourceCategoryType,
  ResourceThreshold,
  ResourceUsed,
} from '@amzn/ee-types';

const isEqualIDCurried =
  (a: ID) =>
  (b: ID): boolean =>
    a.id === b.id;

const isEqualResourceCategoryTypeCurried = (a: ResourceCategoryType) => (b: ResourceCategoryType) =>
  a.resourceCategory === b.resourceCategory && a.resourceType === b.resourceType;

export const mergeAccountResourceUsedThresholds = (
  accountResourcesUsed: AccountResourceUsed[],
  accountResourceThresholds: AccountResourceThreshold[],
): AccountResourceThresholdsUsed[] =>
  accountResourcesUsed.flatMap((accountResourceUsed: AccountResourceUsed) =>
    accountResourceThresholds.filter(isEqualIDCurried(accountResourceUsed)).map((accountResourceThreshold) => ({
      id: accountResourceUsed.id,
      resourceThresholdsUsed: accountResourceUsed.resourcesUsed.flatMap((resourceUsed: ResourceUsed) =>
        accountResourceThreshold.resourceThresholds
          .filter(isEqualResourceCategoryTypeCurried(resourceUsed))
          .map((resourceThreshold: ResourceThreshold) => ({ ...resourceUsed, ...resourceThreshold })),
      ),
    })),
  );
