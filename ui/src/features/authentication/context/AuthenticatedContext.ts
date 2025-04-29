/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { createContext, useContext } from 'react';
import { UserData } from '../../users/types/UserInterface';

export interface AuthenticatedContextData {
  currentUser: UserData;
}

export const AuthenticatedContext = createContext<AuthenticatedContextData | null>(null);
AuthenticatedContext.displayName = 'AuthenticatedContext';

export function useAuthenticatedContext(): AuthenticatedContextData {
  const ctx = useContext(AuthenticatedContext);
  if (!ctx) {
    throw Error(
      'AuthenticatedContext was null, please check that it is not called outside of a component or outside the authenticated pages',
    );
  }
  return ctx;
}
