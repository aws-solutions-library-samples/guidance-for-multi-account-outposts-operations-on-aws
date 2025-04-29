/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { httpApiGet, httpApiPut } from '../../../helpers/ApiHelpers';
import { removeNulls } from '../../../helpers/BaseHelpers';
import { UserData } from '../../users/types/UserInterface';

export function getCurrentUser(): Promise<UserData> {
  return httpApiGet('api/user');
}

export function updateCurrentUser(user: UserData): Promise<UserData> {
  const params = {};

  // Remove nulls and omit extra fields from the payload before calling the API
  // A user can self-update only their firstName, lastName or email address
  const data: Partial<UserData> = removeNulls({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
  });
  return httpApiPut(`api/user`, { data, params });
}
