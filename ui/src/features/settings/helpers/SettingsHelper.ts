/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import defaultsDeep from 'lodash/defaultsDeep';
import { SettingsFile } from '../types/SettingsInterface';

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
    autoLogoutTimeoutInMinutes: import.meta.env.VITE_AUTO_LOGOUT_TIMEOUT_IN_MINUTES || 30,
    autoTokenRefreshInMinutes: import.meta.env.VITE_AUTO_TOKEN_REFRESH_IN_MINUTES || 5,
    version: import.meta.env.VITE_VERSION,
    versionDisclaimerContent:
      import.meta.env.VITE_VERSION_DISCLAIMER_CONTENT ||
      'This sample code is provided to you as AWS Content under the AWS Customer Agreement, or the relevant written agreement between you and AWS (whichever applies). You should not use this sample code in your production accounts, or on production, or other critical data. You are responsible for testing, securing, and optimizing the sample code as appropriate for production grade use based on your specific quality control practices and standards. AWS may reuse these assets in future engagements, but we will not share your confidential data nor your intellectual property with other customers. Prototyping engagements are offered on a no-fee basis. However, you may incur AWS charges for creating or using AWS chargeable resources, such as running Amazon EC2 instances or using Amazon S3 storage.',
    versionDisclaimerHeader:
      import.meta.env.VITE_VERSION_DISCLAIMER_HEADER ||
      'Not for any critical, production, or otherwise important code, data, or other Content.',
  },
};

export const loadSettingsFile = async (settingsFileUrl: string): Promise<SettingsFile> => {
  const response = await fetch(settingsFileUrl);
  const jsonData = await response.json();

  return defaultsDeep(jsonData, defaultSettings);
};
