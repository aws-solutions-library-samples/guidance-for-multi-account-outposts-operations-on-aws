/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export type ResourceCategory = 'EC2' | 'S3' | 'EBS';

export type ResourceCategoryType = {
  resourceCategory: ResourceCategory;
  resourceType: string;
};

export type ThresholdDatum = [
  account: string,
  resourceCategory: ResourceCategory,
  resourcesType: string,
  soft: number,
  hard: number,
];

export type ResourceUsed = ResourceCategoryType & { used: number };

export type ID = { id: string };

export type AccountResourceUsed = ID & {
  resourcesUsed: ResourceUsed[];
};

export type Threshold = {
  soft: number;
  hard: number;
};

export type ResourceThreshold = ResourceCategoryType & { threshold: Threshold };

export type AccountResourceThreshold = {
  id: string;
  resourceThresholds: ResourceThreshold[];
};

export type ResourceThresholdUsed = ResourceUsed & ResourceThreshold;

export type AccountResourceThresholdsUsed = Pick<AccountResourceThreshold, 'id'> & {
  resourceThresholdsUsed: ResourceThresholdUsed[];
};

export type OutpostResourcesAvailableOutput = Record<string, number>;
