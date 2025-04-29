/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Suspense } from 'react';
import { Path, Navigate, Route, Routes } from 'react-router-dom';
import { RouteEntry } from '../../types/RouteInterface';
import { componentTypeToComponent } from '../helpers/ComponentsHelpers';
import { UserData } from '../../features/users/types/UserInterface';

export interface RouteBuilderProps {
  defaultRoute: string | Partial<Path>;
  currentUser: UserData | undefined;
  routes: RouteEntry[];
}

export interface RouteTreeNodeProps {
  currentUser: UserData | undefined;
  parentPath: string;
  route: RouteEntry;
}

export const RouteTree = ({ defaultRoute, currentUser, routes }: RouteBuilderProps) => {
  const isRouteAllowed = (route: RouteEntry, currentUser: UserData | undefined): boolean => {
    if (!route.isAllowedCallback) {
      return true;
    }

    return route.isAllowedCallback(currentUser);
  };
  const generateRouteTreeNode = ({ currentUser, parentPath, route }: RouteTreeNodeProps) => (
    <Route key={`${parentPath}/${route.path}`} path={route.path} element={componentTypeToComponent(route.page, {})}>
      {!!route.subRoutes?.length &&
        route.subRoutes
          .filter((route) => isRouteAllowed(route, currentUser))
          .map((subRoute) =>
            generateRouteTreeNode({
              currentUser,
              parentPath: `${parentPath}/${route.path}`,
              route: subRoute,
            }),
          )}
    </Route>
  );
  return (
    <Suspense fallback={<></>}>
      <Routes>
        <Route path="/" element={<Navigate to={defaultRoute} replace />} />
        {routes
          .filter((route) => isRouteAllowed(route, currentUser))
          .map((route) =>
            generateRouteTreeNode({
              currentUser,
              parentPath: ``,
              route,
            }),
          )}
        <Route path="*" element={<Navigate to={defaultRoute} replace />} />
      </Routes>
    </Suspense>
  );
};
