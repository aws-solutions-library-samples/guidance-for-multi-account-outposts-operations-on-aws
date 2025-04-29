/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { encodeCurrentPath } from '../../../helpers/RoutingHelpers';
import { LoadingLayout } from '../../../components/layouts/LoadingLayout';
import { ErrorBox } from '../../../components/helpers/ErrorBox';
import { RouteTree } from '../../../components/routing/RouteTree';
import { authenticatedSideMenu, authenticatedTopMenu, defaultAuthenticatedRoute } from '../AuthenticatedMenuItems';
import { AuthenticatedRoutes } from '../AuthenticatedRoutes';
import { AuthenticatedContext, AuthenticatedContextData } from '../context/AuthenticatedContext';
import { AutoLogout } from '../components/AutoLogout';
import { useGetCurrentUserQuery } from '../queries/CurrentUserQueries';
import { useGetAuthStatusQuery } from '../queries/AuthenticationQueries';
import { MainLayout } from '../../../components/layouts/MainLayout';
import { logoutAndRedirect } from '../helpers/AuthenticationHelpers';
import { displayError } from '../../../helpers/NotificationHelpers';
import { useApplicationContext } from '../../../context/ApplicationContext';

const AuthenticatedPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { websiteBasePath, websiteBaseUrl } = useApplicationContext();
  const { isAuthenticated, isCheckingAuthStatus, authStatusCheckError } = useGetAuthStatusQuery(websiteBaseUrl);
  const { data: currentUser, error, isLoading } = useGetCurrentUserQuery(!!isAuthenticated);

  const handleLogout = async () => {
    try {
      await logoutAndRedirect(websiteBaseUrl);
    } catch (error) {
      displayError(error as Error);
    }
  };

  useEffect(
    () => () => {
      // clean all cached queries on leaving the authenticated area
      queryClient.invalidateQueries();
    },
    [],
  );

  useEffect(() => {
    if (isCheckingAuthStatus) {
      return;
    }
    // if there is an error or the user is not authenticated redirect to the login page
    if (!isAuthenticated || authStatusCheckError) {
      if (document.location.pathname !== '/' || !!document.location.search) {
        navigate(`/login?redirect=${encodeCurrentPath(websiteBasePath)}`);
      } else {
        navigate(`/login`);
      }
    }
  }, [isAuthenticated, isCheckingAuthStatus, authStatusCheckError]);

  if (error) {
    return <ErrorBox error={error!} />;
  }
  if (isCheckingAuthStatus || isLoading || !currentUser) {
    return <LoadingLayout />;
  }
  const context: AuthenticatedContextData = {
    currentUser,
  };
  return (
    <AuthenticatedContext.Provider value={context}>
      <AutoLogout />
      <MainLayout
        basePath={defaultAuthenticatedRoute}
        sideNavigation={authenticatedSideMenu(websiteBasePath, currentUser)}
        topMenu={authenticatedTopMenu(websiteBasePath, currentUser, navigate, handleLogout)}
      >
        <RouteTree defaultRoute={defaultAuthenticatedRoute} currentUser={currentUser} routes={AuthenticatedRoutes} />
      </MainLayout>
    </AuthenticatedContext.Provider>
  );
};

export default AuthenticatedPage;
