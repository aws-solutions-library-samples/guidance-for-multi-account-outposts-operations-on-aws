/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export interface BrandingDetails {
  login: {
    title: string;
    subtitle: string;
  };
  main: {
    title: string;
  };
  page: {
    title: string;
  };
}

export interface SettingsDetails {
  region: string;
  autoLogoutTimeoutInMinutes: number;
  autoTokenRefreshInMinutes: number;
  version: string;
  versionDisclaimerContent: string;
  versionDisclaimerHeader: string;
}

export interface SettingsFile {
  branding: BrandingDetails;
  settings: SettingsDetails;
}
