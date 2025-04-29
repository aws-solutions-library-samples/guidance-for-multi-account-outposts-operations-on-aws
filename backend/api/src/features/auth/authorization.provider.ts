/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { AuthorizationRequest } from './authorization-request';

export const AuthorizationProvider = 'APP_AUTHORIZATION_PROVIDER';

export interface AuthorizationProvider {
  can(request: AuthorizationRequest): Promise<boolean>;
}
