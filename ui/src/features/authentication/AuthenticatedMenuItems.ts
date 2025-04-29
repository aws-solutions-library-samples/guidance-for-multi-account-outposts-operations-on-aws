/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { SideNavigationProps } from '@cloudscape-design/components/side-navigation';
import type { TopNavigationProps } from '@cloudscape-design/components/top-navigation';
import { addPrefixToInternalLink } from '../../helpers/LinkHelpers';
import { addPrefixToMenuItems } from '../../helpers/MenuItemHelpers';
import { dashboardsSideMenu } from '../dashboards/DashboardsMenuItems';
import { getUserDisplayName } from '../users/helpers/UserHelpers';
import type { UserData } from '../users/types/UserInterface';
import { resourcesSideMenu } from '../resources/ResourcesMenuItems';

export const authenticatedSideMenu = (
  websiteBasePath: string,
  currentUser: UserData | undefined,
): SideNavigationProps.Item[] => {
  const allRoutes: SideNavigationProps.Item[] = [...dashboardsSideMenu(currentUser), ...resourcesSideMenu(currentUser)];

  return addPrefixToMenuItems(websiteBasePath, allRoutes);
};

export const authenticatedTopMenu = (
  websiteBasePath: string,
  currentUser: UserData,
  navigate: (href: string) => void,
  logout: () => void,
): TopNavigationProps.Utility[] => [
  {
    type: 'menu-dropdown',
    text: getUserDisplayName(currentUser),
    description: currentUser.email || '',
    iconName: 'user-profile',
    items: [
      { id: 'profile', text: 'Profile', href: addPrefixToInternalLink(websiteBasePath, '/user/view') },
      { id: 'logout', text: 'Sign out' },
    ],
    onItemFollow: (event) => {
      event.preventDefault();
      if (!event.detail.external) {
        navigate(event.detail.href!.replace(websiteBasePath, ''));
      }
    },
    onItemClick: (event) => {
      event.preventDefault();
      if (event.detail.id === 'logout') {
        logout();
      }
    },
  },
];

export const defaultAuthenticatedRoute = '/dashboards';
