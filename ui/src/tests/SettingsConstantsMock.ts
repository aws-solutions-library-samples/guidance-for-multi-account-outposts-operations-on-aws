/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SettingsFile } from '../features/settings/types/SettingsInterface';

const mockEnvVariable = {
  BASE_URL: '/',
  VITE_AUTO_LOGOUT_TIMEOUT_IN_MINUTES: 10,
  VITE_AUTO_TOKEN_REFRESH_IN_MINUTES: 5,
  VITE_VERSION_DISCLAIMER_CONTENT: 'mock disclaimer content',
  VITE_VERSION_DISCLAIMER_HEADER: 'mock disclaimer header',
  VITE_VERSION: '0.0.0',
};

// websiteBaseName is used as a root path for the website
// for example, https://<domain name>/<websiteBaseName>/<component or web page>
const websiteBaseName = mockEnvVariable.BASE_URL;
const autoLogoutTimeoutInMinutes = mockEnvVariable.VITE_AUTO_LOGOUT_TIMEOUT_IN_MINUTES;
const autoTokenRefreshInMinutes = mockEnvVariable.VITE_AUTO_TOKEN_REFRESH_IN_MINUTES;

const version = mockEnvVariable.VITE_VERSION;
const versionDisclaimerContent = mockEnvVariable.VITE_VERSION_DISCLAIMER_CONTENT;
const versionDisclaimerHeader = mockEnvVariable.VITE_VERSION_DISCLAIMER_HEADER;

const defaultSettings: SettingsFile = {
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
    autoLogoutTimeoutInMinutes,
    autoTokenRefreshInMinutes,
    version,
    versionDisclaimerContent,
    versionDisclaimerHeader,
  },
};

export { websiteBaseName, defaultSettings };
