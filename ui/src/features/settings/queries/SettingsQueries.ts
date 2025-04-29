/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useQuery } from '@tanstack/react-query';
import { loadSettingsFile } from '../helpers/SettingsHelper';
import { SettingsFile } from '../types/SettingsInterface';
import { settingsFileCacheTime } from '../constants/SettingsConstants';

export const useGetSettingsFile = (settingsFileUrl: string) =>
  useQuery<SettingsFile, Error>({
    queryKey: ['global-settings'],
    queryFn: () => loadSettingsFile(settingsFileUrl),
    staleTime: settingsFileCacheTime,
    cacheTime: settingsFileCacheTime,
  });
