/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable no-console */
import isNil from 'lodash/isNil';
import isObject from 'lodash/isObject';
import isBoolean from 'lodash/isBoolean';
import { parseError, delay } from './BaseHelpers';
import { websiteBaseName } from '../features/settings/constants/SettingsConstants';

export const config = {
  apiPath: websiteBaseName,
  fetchMode: 'cors',
  maxRetryCount: 4,
};

export function getApiPath(): string | undefined {
  let apiPath = config.apiPath;

  if (apiPath?.endsWith('/')) {
    apiPath = apiPath.substring(0, apiPath.length - 1);
  }
  return apiPath;
}

const CSRFExcludeList = [/api\/csrf/, /api\/authentication/, /api\/auth/];
let csrfToken: string | undefined;
const CsrfHeaderName = 'X-CSRF-Token';

export async function initCsrfToken(skipCsrf = false, urlPath = 'api/csrf') {
  if (skipCsrf || csrfToken) {
    return;
  }
  const csrfResponse: { csrfToken?: string } = await fetchJson(`${getApiPath()}/${urlPath}`, {
    method: 'GET',
  });
  csrfToken = csrfResponse.csrfToken;
}

export function getCsrfToken() {
  return csrfToken;
}

type FetchJsonOpts = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  params?: Record<string, string>;
  body?: BodyInit | null | undefined;
  skipCsrf?: boolean;
  isBlob?: boolean; // provide the ability to return non JSON data
  signal?: AbortSignal;
};

// TODO: Replace with an alternative JSON fetcher or refactor to reduce complexity
// eslint-disable-next-line complexity
export async function fetchJson<T = Response>(
  url: string,
  options: FetchJsonOpts = {},
  retryCount = 0,
  tokenRefreshAttempted = false,
  skipCsrf = false,
): Promise<T> {
  let urlWithQueryParams = url;
  // see https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };
  const csrfRequired = !(options.skipCsrf || skipCsrf || CSRFExcludeList.some((exp) => exp.test(url)));
  if (csrfRequired) {
    await initCsrfToken();
    headers[CsrfHeaderName] = csrfToken!;
  }
  // Read token from sessionStorage
  const token = sessionStorage.getItem('token');
  if (token) {
    headers.Authorization = `Bearer ${token}`; // Backend only supports Bearer Authorization
  }
  const body = '' as RequestInit['body'];
  const merged = {
    method: 'GET' as 'GET' | 'POST' | 'PUT' | 'DELETE',
    credentials: 'include' as RequestInit['credentials'],
    cache: 'no-cache' as RequestInit['cache'],
    mode: config.fetchMode as RequestInit['mode'],
    redirect: 'follow' as RequestInit['redirect'],
    body,
    ...options,
    headers: { ...headers, ...options.headers },
  };

  if (merged.method === 'GET') delete merged.body; // otherwise fetch will throw an error

  if (merged.params) {
    // if query string parameters are specified then add them to the URL
    // The merged.params here is just a plain JavaScript object with key and value
    // For example {key1: value1, key2: value2}

    // Get keys from the params object such as [key1, key2] etc
    const paramKeys: string[] = Object.keys(merged.params);

    // Filter out params with undefined or null values
    const paramKeysToPass = paramKeys.filter((key) => !isNil(merged.params![key]));
    const query = paramKeysToPass
      .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(merged.params![key])}`)
      .join('&');
    urlWithQueryParams = query ? `${url}?${query}` : url;
  }
  let response: Response;
  try {
    response = await fetch(urlWithQueryParams, merged);
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw err;
    }
    // this will capture network/timeout errors, because fetch does not consider http Status 5xx or 4xx as errors
    if (retryCount < config.maxRetryCount) {
      let backoff = retryCount * retryCount;
      if (backoff < 1) backoff = 1;
      await delay(backoff);
      return fetchJson(url, options, retryCount + 1);
    }
    throw parseError(err as Error);
  }
  const httpStatus = response.status;
  if (httpStatus === 401 && !tokenRefreshAttempted && !url.endsWith('/auth/refresh')) {
    await refreshToken();
    return fetchJson(url, options, 0, true);
  }
  if (httpStatus >= 501 && retryCount < config.maxRetryCount) {
    let backoff = retryCount * retryCount;
    if (backoff < 1) backoff = 1;
    // console.log(`Retrying count = ${retryCount}, Backoff = ${backoff}`);
    await delay(backoff);
    return fetchJson(url, options, retryCount + 1);
  }

  let responseBody;
  if (options.isBlob && typeof response.blob === 'function') {
    responseBody = response.blob();
  } else if (typeof response.text === 'function') {
    responseBody = await response.text();
  } else {
    responseBody = response;
  }

  let result;
  try {
    if (options.isBlob || isObject(responseBody)) {
      result = responseBody;
    } else {
      result = responseBody ? JSON.parse(responseBody) : undefined;
    }
  } catch (err) {
    if (httpStatus >= 400) {
      throw parseError({
        message: responseBody as string,
        status: httpStatus,
      });
    }

    throw parseError(new Error('The server did not return a json response.'));
  }
  if (isBoolean(response.ok) && !response.ok) {
    throw parseError({ ...result, status: httpStatus });
  }

  return result;
}

// ---------- helper functions ---------------

type GetOptions = {
  params?: Record<string, string>;
  skipCsrf?: boolean;
  headers?: Record<string, string>;
  isBlob?: boolean; // provide the ability to return non JSON data
  signal?: AbortSignal;
};
type MutateOptions = GetOptions & { data?: unknown };

export function httpApiGet<T = Response>(
  urlPath: string,
  { params, skipCsrf, headers, isBlob, signal }: GetOptions = {},
): Promise<T> {
  return fetchJson(`${getApiPath()}/${urlPath}`, {
    method: 'GET',
    params,
    skipCsrf,
    headers,
    isBlob,
    signal,
  });
}

export function httpApiPost<T = Response>(
  urlPath: string,
  { data, params, skipCsrf, headers, isBlob, signal }: MutateOptions = {},
): Promise<T> {
  return fetchJson(`${getApiPath()}/${urlPath}`, {
    method: 'POST',
    params,
    body: JSON.stringify(data),
    skipCsrf,
    headers,
    isBlob,
    signal,
  });
}

export function httpApiPut<T = Response>(
  urlPath: string,
  { data, params, skipCsrf, headers, isBlob, signal }: MutateOptions = {},
): Promise<T> {
  return fetchJson(`${getApiPath()}/${urlPath}`, {
    method: 'PUT',
    params,
    body: JSON.stringify(data),
    skipCsrf,
    headers,
    isBlob,
    signal,
  });
}

export function httpApiPatch<T = Response>(
  urlPath: string,
  { data, params, skipCsrf, headers, isBlob, signal }: MutateOptions = {},
): Promise<T> {
  return fetchJson(`${getApiPath()}/${urlPath}`, {
    method: 'PATCH',
    params,
    body: JSON.stringify(data),
    skipCsrf,
    headers,
    isBlob,
    signal,
  });
}

export function httpApiDelete<T = Response>(
  urlPath: string,
  { data, params, skipCsrf, headers, isBlob, signal }: MutateOptions = {},
): Promise<T> {
  return fetchJson(`${getApiPath()}/${urlPath}`, {
    method: 'DELETE',
    params,
    body: JSON.stringify(data),
    skipCsrf,
    headers,
    isBlob,
    signal,
  });
}

export async function refreshToken(): Promise<void> {
  // Read refreshToken from sessionStorage if available
  const refreshToken = sessionStorage.getItem('refreshToken');
  const response = await httpApiPost<{ isAuthenticated: boolean; data?: { token: string } }>('api/auth/refresh', {
    headers: refreshToken ? { 'refresh-token': refreshToken } : {},
  });
  if (response.data) {
    sessionStorage.setItem('token', response.data.token);
  }
}
