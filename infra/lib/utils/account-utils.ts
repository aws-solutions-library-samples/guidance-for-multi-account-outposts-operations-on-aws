/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
const awsServiceIdAliases: Record<string, string> = { 'Amazon RDS': 'RDS' };
const awsServiceIds = Object.keys(awsServiceIdAliases);
export const appendAwsServiceIds = (accountIds: string[]) => [...accountIds, ...awsServiceIds];
export const toAccountAliasCurried = (accountIds: string[]) => (accountId: string) =>
  awsServiceIds.includes(accountId) ? awsServiceIdAliases[accountId] : `acc-${accountIds.indexOf(accountId)}`;
