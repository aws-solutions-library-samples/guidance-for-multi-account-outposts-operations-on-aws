/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ListResult } from '../../../types/ListResultInterface';
import { MutationHooksProps } from '../../../types/QueriesInterface';
import { addUser, deleteUser, getUserByUid, getUsers, updateUser } from '../api/UsersApi';
import { UserData } from '../types/UserInterface';

export const useGetUserByUidQuery = (uid: string | undefined) =>
  useQuery<UserData, Error>({
    enabled: !!uid,
    queryKey: ['users', uid],
    queryFn: () => getUserByUid(uid!),
  });

export const useGetUsersQuery = (refetchInterval?: number) =>
  useQuery<ListResult<UserData>, Error>({
    queryKey: ['users'],
    queryFn: () => getUsers(),
    refetchInterval,
  });

export const useAddUserMutation = (props?: MutationHooksProps) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updatedUser: Partial<UserData>) => addUser(updatedUser),
    onSuccess: (data, variables, context) => {
      // refresh listings
      queryClient.invalidateQueries({ queryKey: ['users'] });
      if (props?.onSuccess) {
        props.onSuccess(data, variables, context);
      }
    },
    onError: props?.onError,
  });
};

export const useUpdateUserMutation = (props?: MutationHooksProps) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updatedUser: UserData) => updateUser(updatedUser),
    onSuccess: (updatedUser, variables, context) => {
      // refresh listings
      queryClient.invalidateQueries({ queryKey: ['users'] });
      if (props?.onSuccess) {
        props.onSuccess(updatedUser, variables, context);
      }
    },
    onError: props?.onError,
  });
};

export const useDeleteUserMutation = (props?: MutationHooksProps) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (uid: string) => deleteUser(uid),
    onSuccess: (data, variables, context) => {
      // refresh listings
      queryClient.invalidateQueries({ queryKey: ['users'] });
      if (props?.onSuccess) {
        props.onSuccess(data, variables, context);
      }
    },
    onError: props?.onError,
  });
};
