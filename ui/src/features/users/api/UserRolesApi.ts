/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { httpApiGet } from '../../../helpers/ApiHelpers';
import { ListResult } from '../../../types/ListResultInterface';
import { UserRoleData } from '../types/UserRoleInterface';

export function getUserRoles(): Promise<ListResult<UserRoleData>> {
  return httpApiGet('api/user-roles');
}
