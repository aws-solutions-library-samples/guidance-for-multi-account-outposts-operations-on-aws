/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { lazy } from 'react';
import { RouteEntry } from './types/RouteInterface';

const LoginPage = lazy(() => import('./features/authentication/pages/LoginPage'));
const AuthenticatedPage = lazy(() => import('./features/authentication/pages/AuthenticatedPage'));

const PublicRoutes: RouteEntry[] = [
  {
    path: '/login',
    page: LoginPage,
  },
  // ⬇️ NOT authenticated routes below ⬇️ before fallback to authenticated routes...
  //    NOT authenticated routes here
  // ⬆️ NOT authenticated routes above ⬆️ before fallback to authenticated routes...
];

const PrivateRoutes: RouteEntry[] = [
  {
    path: '*',
    page: AuthenticatedPage,
    // Authenticated routes are in `./features/authentication/AuthenticatedRoutes.ts`
  },
];

export const BaseRoutes: RouteEntry[] = [...PublicRoutes, ...PrivateRoutes];
