/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import pkceChallenge from 'pkce-challenge';
import localStorageKeys from '../../../constants/LocalStorageKeysConstants';
import { storage } from '../../../helpers/BaseHelpers';
import { getQueryParam, removeQueryParams } from '../../../helpers/RoutingHelpers';
import { authStatus, exchangeAuthCodeForIdToken, getAuthRedirectUrl, logout } from '../api/AuthenticationApi';

export const removeAuthCodeFromUrl = () => {
  const newUrl = removeQueryParams(document.location, ['code']);
  window.history.replaceState({}, document.title, newUrl);
};

export const isAuthenticated = async (websiteBaseUrl: string): Promise<boolean> => {
  // check if there is a code in the query params.
  const code = getQueryParam(document.location, 'code');
  if (code) {
    // we assume that the code is an auth code and attempt a token exchange
    removeAuthCodeFromUrl(); // we remove the Auth Code from the url for a good security measure

    // get the PKCE verification code from localstorage
    const pkceVerifier = storage.getItem(localStorageKeys.pkceVerifier);

    // this is a one-time code so we delete it as it is no longer useful after this
    storage.removeItem(localStorageKeys.pkceVerifier);

    const response = await exchangeAuthCodeForIdToken(code, websiteBaseUrl, pkceVerifier);
    if (response.isAuthenticated && !!response.data) {
      sessionStorage.setItem('token', response.data.token);
      sessionStorage.setItem('refreshToken', response.data.refreshToken);
    }
  }

  // now check if we are logged in
  return authStatus();
};

export const redirectToLogin = async (websiteBaseUrl: string) => {
  const state = getQueryParam(document.location, 'redirect') || '';

  const challenge = pkceChallenge(128);

  // save the PKCE verification code to local storage
  // we need to present this code after we are redirected back from the IDP
  const setItemSuccess = storage.setItem(localStorageKeys.pkceVerifier, challenge.code_verifier);

  // make sure, we only present the challenge when we have successfully saved the verifier
  const codeChallenge = setItemSuccess ? challenge.code_challenge : undefined;

  const authorizeResponse = await getAuthRedirectUrl(websiteBaseUrl, state, codeChallenge);

  window.location = authorizeResponse.redirectUrl as unknown as Location;
};

export const logoutAndRedirect = async (logoutUrl: string) => {
  const logoutResponse = await logout(logoutUrl);
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('refreshToken');
  if (logoutResponse.logoutUrl) {
    window.location = logoutResponse.logoutUrl as unknown as Location;
  } else {
    window.location = logoutUrl as unknown as Location;
  }
};
