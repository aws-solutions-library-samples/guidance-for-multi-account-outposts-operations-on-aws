/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  AccountResourceThreshold,
  AccountResourceThresholdsUsed,
  OutpostResourcesAvailableOutput,
} from '@amzn/ee-types';
import { httpApiGet, httpApiPut } from '../../helpers/ApiHelpers';

export const getAccounts = () => httpApiGet<AccountResourceThresholdsUsed[]>('api/resources/thresholds');

export const getOutpostResourcesAvailable = () =>
  httpApiGet<OutpostResourcesAvailableOutput>('api/resources/available');

export const putAccount = (accountResourceThreshold: AccountResourceThreshold) =>
  httpApiPut('api/resources/thresholds', { data: accountResourceThreshold });
