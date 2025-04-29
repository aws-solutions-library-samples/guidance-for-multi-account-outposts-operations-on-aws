/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { SideNavigationProps } from '@cloudscape-design/components/side-navigation';
import { UserData } from './types/UserInterface';
import { isUserAdmin } from './helpers/UserHelpers';

export const usersSideMenu = (currentUser: UserData | undefined): SideNavigationProps.Item[] => {
  let allRoutes: SideNavigationProps.Item[] = [];

  if (isUserAdmin(currentUser)) {
    allRoutes = [
      { type: 'divider' },
      {
        type: 'section-group',
        title: 'Users',
        items: [
          { type: 'link', text: 'Users', href: '/users' },
          { type: 'link', text: 'Add new', href: '/users/add/cognito' },
        ],
      },
    ];
  }

  return allRoutes;
};
