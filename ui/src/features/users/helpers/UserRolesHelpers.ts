/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { DropdownOption, SelectOption } from '../../../types/ControlOptionInterface';
import { UserRoleData } from '../types/UserRoleInterface';

export const getUserRolesDropdownOptions = (userRoles: UserRoleData[] | undefined): DropdownOption[] =>
  userRoles?.map((userRole) => ({
    key: userRole.id,
    value: userRole.id,
    text: userRole.id,
  })) || [];

export const getUserRolesOptions = (userRoles: UserRoleData[] | undefined): SelectOption[] =>
  userRoles?.map((userRole) => ({ label: userRole.id, value: userRole.id })) || [];
