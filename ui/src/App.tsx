/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useEffect, useState } from 'react';
import { Path, useHref, useLocation } from 'react-router-dom';

import { BaseRoutes } from './BaseRoutes';
import { ErrorBox } from './components/helpers/ErrorBox';
import { LoadingLayout } from './components/layouts/LoadingLayout';
import { RouteTree } from './components/routing/RouteTree';
import { ApplicationContext, initializeApplicationContext } from './context/ApplicationContext';
import { useGetSettingsFile } from './features/settings/queries/SettingsQueries';
import { getRouteLocationFromState } from './helpers/RoutingHelpers';
import { AppContext } from './types/AppContextInterface';

const App = () => {
  const location = useLocation();
  const websiteBasePath = useHref('/');
  const websiteBaseUrl = new URL(websiteBasePath, window.location.origin);

  const { data, isLoading, error } = useGetSettingsFile(
    new URL(`${websiteBaseUrl.pathname}settings.json`, websiteBaseUrl).href,
  );

  const [appContext, setAppContext] = useState<AppContext>(
    initializeApplicationContext(websiteBaseUrl.href, websiteBaseUrl.pathname),
  );

  useEffect(() => {
    document.title = appContext.branding.page.title!;
  }, [appContext]);

  useEffect(() => {
    if (data) {
      setAppContext((oldAppContext) => ({
        ...oldAppContext,
        ...data,
      }));
    }
  }, [data]);

  if (error) {
    return <ErrorBox error={error!} />;
  }
  if (isLoading) {
    return <LoadingLayout />;
  }

  // See https://reacttraining.com/react-router/web/api/withRouter
  const defaultRouteLocation = {
    pathname: '/dashboards',
    search: location.search, // we want to keep any query parameters
    hash: location.hash,
    state: location.state,
  };

  // Get location from state if available; otherwise render default location
  const stateRedirectLocation = getRouteLocationFromState();

  // Do not set external website as default route
  const redirectLocation: string | Partial<Path> = stateRedirectLocation?.match(/\/[^/]+/)
    ? stateRedirectLocation
    : defaultRouteLocation;

  return (
    <ApplicationContext.Provider value={appContext}>
      <RouteTree defaultRoute={redirectLocation} currentUser={undefined} routes={BaseRoutes} />
    </ApplicationContext.Provider>
  );
};

export default App;
