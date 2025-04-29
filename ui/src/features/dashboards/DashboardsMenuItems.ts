/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { SideNavigationProps } from '@cloudscape-design/components/side-navigation';
import { UserData } from '../users/types/UserInterface';
import { isUserAdmin } from '../users/helpers/UserHelpers';

export const dashboardsSideMenu = (currentUser: UserData | undefined): SideNavigationProps.Item[] => {
  let allRoutes: SideNavigationProps.Item[] = [];

  if (isUserAdmin(currentUser)) {
    allRoutes = [{ type: 'link', text: 'Dashboards', href: '/dashboards' }];
  }

  return allRoutes;
};
