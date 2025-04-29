/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { httpApiGet, httpApiPost, httpApiPut, httpApiDelete } from '../../../helpers/ApiHelpers';
import { removeNulls } from '../../../helpers/BaseHelpers';
import { ListResult } from '../../../types/ListResultInterface';
import { UserData } from '../types/UserInterface';

export function getUsers(): Promise<ListResult<UserData>> {
  return httpApiGet('api/users');
}

export function getUserByUid(uid: string): Promise<UserData> {
  return httpApiGet(`api/users/${encodeURIComponent(uid)}`);
}

export function addUser(user: Partial<UserData>): Promise<UserData> {
  const params: Record<string, string> = {};
  const data: Partial<UserData> = removeNulls({
    username: user?.username,
    firstName: user?.firstName,
    lastName: user?.lastName,
    email: user?.email,
    enabled: user?.enabled,
    userRoles: user?.userRoles ? [...user.userRoles] : user?.userRoles,
  });

  return httpApiPost('api/users', { data, params });
}

export function updateUser(user: Partial<UserData>): Promise<UserData> {
  const params = {};

  // Remove nulls and omit extra fields from the payload before calling the API
  // The user is identified by the uid in the url
  const data: Partial<UserData> = removeNulls({
    firstName: user?.firstName,
    lastName: user?.lastName,
    email: user?.email,
    enabled: user?.enabled,
    userRoles: user?.userRoles ? [...user.userRoles] : user?.userRoles,
  });
  return httpApiPut(`api/users/${encodeURIComponent(user.uid!)}`, { data, params });
}

export function deleteUser(uid: string): Promise<Response> {
  return httpApiDelete(`api/users/${encodeURIComponent(uid)}`);
}
