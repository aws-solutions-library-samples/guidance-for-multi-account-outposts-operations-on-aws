/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserData } from '../../users/types/UserInterface';
import { getCurrentUser, updateCurrentUser } from '../api/CurrentUserApi';

export const useGetCurrentUserQuery = (enabled: boolean) => {
  const queryClient = useQueryClient();

  return useQuery<UserData, Error>({
    enabled,
    queryKey: ['users', 'current'],
    queryFn: () => getCurrentUser(),
    onSuccess: (data) => {
      queryClient.setQueryData(['users', data.uid], data);
    },
  });
};

export const useUpdateCurrentUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updatedUser: UserData) => updateCurrentUser(updatedUser),
    onSuccess: (data: UserData) => {
      queryClient.invalidateQueries({ queryKey: ['users', 'current'] });
      queryClient.invalidateQueries({ queryKey: ['users', data.uid] });
    },
  });
};
