/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export type OnErrorHook<TError = Error, TVariables = unknown, TContext = unknown> = (
  error: TError,
  variables: TVariables,
  context: TContext | undefined,
) => Promise<unknown> | unknown;

export type OnSuccessHook<TData = unknown, TVariables = unknown, TContext = unknown> = (
  data: TData,
  variables: TVariables,
  context: TContext | undefined,
) => Promise<unknown> | unknown;

export interface MutationHooksProps {
  onSuccess?: OnSuccessHook;
  onError?: OnErrorHook;
}
