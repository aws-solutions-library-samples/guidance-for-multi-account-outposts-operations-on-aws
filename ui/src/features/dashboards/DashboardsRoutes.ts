/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { lazy } from 'react';
import { RouteEntry } from '../../types/RouteInterface';

const DashboardsPage = lazy(() => import('./DashboardsPage'));

export const DashboardsRoutes: RouteEntry[] = [{ path: '/dashboards', page: DashboardsPage }];
