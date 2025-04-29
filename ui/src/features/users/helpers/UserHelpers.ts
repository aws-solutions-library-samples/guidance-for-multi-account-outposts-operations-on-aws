/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Roles } from '../constants/RolesConstants';
import { UserData } from '../types/UserInterface';

export const isUserUnknown = (user: UserData): boolean => !user?.firstName && !user?.lastName;

export const isUserSystem = (user: UserData): boolean => user?.uid === '_system_';

export const isUserAdmin = (user: UserData | undefined): boolean => !!user?.userRoles?.includes(Roles.admin);

export const getUserDisplayName = (user: UserData): string => (user ? `${user.firstName} ${user.lastName}` : 'Unknown');

export const getUserLongDisplayName = (user: UserData): string => {
  if (!user) {
    return 'Unknown';
  }
  if (isUserSystem(user)) {
    return 'System';
  }
  if (isUserUnknown(user)) {
    return `${user?.username}??`;
  }
  const fullName = `${user.firstName} ${user.lastName}`;
  if (user.email) {
    return `${fullName} (${user.email})`;
  }
  return fullName;
};
