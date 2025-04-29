/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { lazy } from 'react';
import { RouteEntry } from '../../types/RouteInterface';
import { isUserAdmin } from './helpers/UserHelpers';

const AddSingleCognitoUserPage = lazy(() => import('./pages/AddSingleCognitoUserPage'));
const UsersPage = lazy(() => import('./pages/UsersPage'));
const UserDetailsPage = lazy(() => import('./pages/UserDetailsPage'));
const UserEditPage = lazy(() => import('./pages/UserEditPage'));

export const UsersRoutes: RouteEntry[] = [
  { path: '/users', page: UsersPage, isAllowedCallback: isUserAdmin },
  { path: '/users/details', page: UserDetailsPage, isAllowedCallback: isUserAdmin },
  { path: '/users/edit/:id', page: UserEditPage, isAllowedCallback: isUserAdmin },
  { path: '/users/add/cognito', page: AddSingleCognitoUserPage, isAllowedCallback: isUserAdmin },
];
