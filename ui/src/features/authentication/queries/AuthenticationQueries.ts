/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useQuery } from '@tanstack/react-query';
import { isAuthenticated } from '../helpers/AuthenticationHelpers';

export const useGetAuthStatusQuery = (websiteBaseUrl: string) => {
  const { data, isLoading, error, ...others } = useQuery<boolean, Error>({
    queryKey: ['authentication', 'status'],
    queryFn: () => isAuthenticated(websiteBaseUrl),
    // we do not want to cache the authentication status
    staleTime: 0,
    cacheTime: 0,
  });

  return { isAuthenticated: data, isCheckingAuthStatus: isLoading, authStatusCheckError: error, ...others };
};
