/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export interface OutpostConfig {
  instanceFamilies: string[];
  ec2Types: string[];
  volumeTypes: string[];
  accountIds: string[];
  outpostId: string;
}
