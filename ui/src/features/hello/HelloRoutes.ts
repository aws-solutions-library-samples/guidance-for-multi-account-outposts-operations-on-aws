/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { lazy } from 'react';
import { RouteEntry } from '../../types/RouteInterface';

const HelloPageReactQuery = lazy(() => import('./pages/HelloPageReactQuery'));
const HelloPageReactHooks = lazy(() => import('./pages/HelloPageReactHooks'));

export const HelloRoutes: RouteEntry[] = [
  { path: '/hello-react-query', page: HelloPageReactQuery },
  { path: '/hello-react-hooks', page: HelloPageReactHooks },
];
