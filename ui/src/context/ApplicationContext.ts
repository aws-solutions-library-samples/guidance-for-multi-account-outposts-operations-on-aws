/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { createContext, useContext } from 'react';
import type { AppContext } from '../types/AppContextInterface';

import faviconIcon from '../images/favicon.png';
import faviconImage from '../images/favicon-32x32.png';
import logoImage from '../images/logo-image.png';
import loginImage from '../images/login-image.gif';

/**
 * Initializes the application Context, this context is GLOBAL to the application.
 * Public pages also have access to this context, if you wish to add some context after authentication
 * have a look at `ui/src/features/authentication/context/AuthenticatedContext.ts`
 *
 */
export const initializeApplicationContext = (websiteBaseUrl: string, websiteBasePath: string): AppContext => ({
  branding: {
    login: {
      title: '',
      subtitle: '',
    },
    main: {
      title: '',
    },
    page: {
      title: '',
    },
  },
  settings: {
    region: '',
    autoLogoutTimeoutInMinutes: 60,
    autoTokenRefreshInMinutes: 60,
    version: '',
    versionDisclaimerContent: '',
    versionDisclaimerHeader: '',
  },
  assets: {
    images: {
      faviconIcon,
      faviconImage,
      logoImage,
      loginImage,
    },
  },
  websiteBasePath,
  websiteBaseUrl,
});

export const ApplicationContext = createContext<AppContext | null>(null);

export function useApplicationContext(): AppContext {
  const ctx = useContext(ApplicationContext);
  if (!ctx) {
    throw Error('ApplicationContext was null, please check that it is not called outside of a component!');
  }
  return ctx;
}
