/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { httpApiGet, httpApiPost } from '../../../helpers/ApiHelpers';

export async function authStatus(): Promise<boolean> {
  try {
    await httpApiGet('api/auth/status');
    return true;
  } catch {
    return false;
  }
}

export function logout(redirectUrl: string): Promise<{ logoutUrl?: string }> {
  return httpApiPost('api/auth/logout', { data: { redirectUrl } });
}

export function getAuthRedirectUrl(
  redirectUrl: string,
  state: string,
  pkceChallenge?: string,
): Promise<{ redirectUrl: string }> {
  const urlPath = 'api/auth/authorize';
  const data = { redirectUrl, state, pkceChallenge };
  return httpApiPost(urlPath, { data });
}

export function exchangeAuthCodeForIdToken(
  code: string,
  redirectUrl: string,
  pkceVerifier?: string,
): Promise<{ isAuthenticated: boolean; data?: { token: string; refreshToken: string } }> {
  const urlPath = 'api/auth/token';
  const data = { code, redirectUrl, pkceVerifier };
  return httpApiPost(urlPath, { data });
}
