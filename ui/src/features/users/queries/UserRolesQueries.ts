/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ListResult } from '../../../types/ListResultInterface';
import { getUserRoles } from '../api/UserRolesApi';
import { UserRoleData } from '../types/UserRoleInterface';

export const useGetUserRolesQuery = () => {
  const queryClient = useQueryClient();

  const { data, error, isLoading, ...others } = useQuery<ListResult<UserRoleData>, Error, UserRoleData[]>({
    queryKey: ['user-roles'],
    queryFn: () => getUserRoles(),
    select: (results) => results?.items || [],
    onSuccess: (userRoles: UserRoleData[]) => {
      if (!userRoles?.length) {
        return;
      }
      // cache individual records
      userRoles.forEach((userRole) => {
        queryClient.setQueryData(['user-roles', userRole.id], userRole);
      });
    },
  });

  return {
    userRoles: data,
    userRolesError: error,
    userRolesLoading: isLoading,
    ...others,
  };
};
