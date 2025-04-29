/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import * as SettingsConstantsMock from './SettingsConstantsMock';

jest.setTimeout(5000);

jest.mock('../features/settings/constants/SettingsConstants', () => ({
  ...SettingsConstantsMock,
}));
