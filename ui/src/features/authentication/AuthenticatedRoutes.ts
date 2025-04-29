/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { lazy } from 'react';
import { RouteEntry } from '../../types/RouteInterface';
import { DashboardsRoutes } from '../dashboards/DashboardsRoutes';
import { HelloRoutes } from '../hello/HelloRoutes';
import { UsersRoutes } from '../users/UsersRoutes';
import { ResourcesRoutes } from '../resources/ResourcesRoutes';

const UserProfileDetailsPage = lazy(() => import('./pages/UserProfileDetailsPage'));
const UserProfileEditPage = lazy(() => import('./pages/UserProfileEditPage'));

// Login  and Authenticated page is in the root routes file
export const CurrentUserRoutes: RouteEntry[] = [
  { path: '/user/edit', page: UserProfileEditPage },
  { path: '/user/view', page: UserProfileDetailsPage },
];

export const AuthenticatedRoutes: RouteEntry[] = [
  ...CurrentUserRoutes,
  ...UsersRoutes,
  ...HelloRoutes,
  ...DashboardsRoutes,
  ...ResourcesRoutes,
  // Other authenticated routes here...
];
