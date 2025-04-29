/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useAuthenticatedContext } from '../context/AuthenticatedContext';

export interface CurrentUserRoleRestrictedComponentProps {
  allowedRoles: string[];
  children: JSX.Element;
  fallBack?: JSX.Element;
}

export const CurrentUserRoleRestrictedComponent = ({
  allowedRoles,
  children,
  fallBack,
}: CurrentUserRoleRestrictedComponentProps) => {
  const { currentUser } = useAuthenticatedContext();

  if (allowedRoles.some((role) => currentUser?.userRoles?.includes(role))) {
    return children;
  }

  return fallBack || <></>;
};
