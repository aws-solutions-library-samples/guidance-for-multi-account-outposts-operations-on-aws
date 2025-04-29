/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { BrandingDetails, SettingsDetails } from '../features/settings/types/SettingsInterface';

export interface AppContext {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  assets: Record<string, any>;
  branding: BrandingDetails;
  settings: SettingsDetails;
  websiteBasePath: string;
  websiteBaseUrl: string;
  [key: string]: unknown;
}
