/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { NavigateFunction, Location as ReactRouterLocation } from 'react-router-dom';

export function getQueryParam(location: string | URL | Location, key: string): string | null {
  const queryParams = new URL(location as string).searchParams;
  return queryParams.get(key);
}

export function addQueryParams(location: string | URL | Location, params: Record<string, string>): string {
  const url = new URL(location as string);
  const queryParams = url.searchParams;

  const keys = Object.keys(params);
  keys.forEach((key) => {
    queryParams.append(key, params[key]);
  });

  let newUrl = url.origin + url.pathname;

  if (queryParams.toString()) {
    newUrl += `?${queryParams.toString()}`;
  }

  newUrl += url.hash;
  return newUrl;
}

export function removeQueryParams(location: string | URL | Location, keys: string[]): string {
  const url = new URL(location as string);
  const queryParams = url.searchParams;

  keys.forEach((key) => {
    queryParams.delete(key);
  });

  let newUrl = url.origin + url.pathname;

  if (queryParams.toString()) {
    newUrl += `?${queryParams.toString()}`;
  }

  newUrl += url.hash;
  return newUrl;
}

export const isAbsoluteUrl = (url: string): boolean => /^https?:/.test(url);

export function createLinkWithSearch({
  location,
  pathname,
  search,
}: {
  location: ReactRouterLocation;
  pathname: string;
  search: string;
}): Partial<ReactRouterLocation> {
  return {
    pathname,
    search: search || location.search,
    hash: location.hash,
    state: location.state,
  };
}

export function createLink({
  location,
  pathname,
  search,
}: {
  location: ReactRouterLocation;
  pathname: string;
  search?: string;
}): Partial<ReactRouterLocation> {
  return {
    pathname,
    search,
    hash: location.hash,
    state: location.state,
  };
}

export function reload(): void {
  setTimeout(() => {
    window.location.reload();
  }, 150);
}

/**
 * A generic goto function. Pass in the history and location objects a the router returns them from `useHistory` and `useLocation`
 *
 * See below snippet as an example for using this function from within some react component
 * containing "location" and "history" props.
 *
 * const navigate = navigateFn({ location: useLocation(), navigate: NavigateFunction });
 * navigate('/some-path');
 *
 * @param props
 */
export function navigateFn(props: {
  location: ReactRouterLocation;
  navigate: NavigateFunction;
}): (pathname: string, search?: string) => void {
  return (pathname: string, search?: string) => {
    const link = createLink({ location: props.location, pathname, search });
    props.navigate(link);
  };
}

export function encodeCurrentPath(websiteBaseName: string) {
  let adjustedPath = window.location.pathname;
  if (websiteBaseName) {
    adjustedPath = adjustedPath.replace(websiteBaseName, '');
  }
  const currLocation = {
    pathname: adjustedPath,
    search: window.location.search,
  };
  return btoa(JSON.stringify({ location: currLocation }));
}

export function getRouteLocationFromState(): string | undefined {
  const b64State = getQueryParam(document.location, 'state');
  if (!b64State) {
    return undefined;
  }

  removeQueryParams(document.location, ['state']);
  try {
    // base64-decode state string and parse JSON object with shape { location: { pathname, search } }
    const state = JSON.parse(atob(decodeURIComponent(b64State)));
    const { location } = state;
    if (location.pathname) {
      let search = location.search || '';

      // forward the code query param for auth flow
      const code = getQueryParam(document.location, 'code');
      if (code) {
        search = search ? `${search}&code=${code}` : `?code=${code}`;
      }
      // Combine URL path and query parameters
      return location.pathname + search;
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Failed to parse base64-encoded state fragment', { error });
  }
  return undefined;
}

/**
 * React router tools to generate query param is generating multiple time the same query param in the url
 * which is potentially breaking for the framework behind.
 * This helper will create a comma separated list instead.
 */
export const generateQueryParams = (params: Record<string, string | string[] | number | boolean | null | undefined>) =>
  Object.entries(params)
    .filter(([, value]) => {
      if (value === undefined || value === null) {
        return false;
      }
      if (typeof value === 'number' || typeof value === 'boolean') {
        return true;
      }
      if (typeof value === 'string') {
        return !!value;
      }

      return !!value.length;
    })
    .map(([key, value]) => {
      let formattedValue = '';
      if (typeof value === 'number') {
        formattedValue = `${value}`;
      } else if (typeof value === 'boolean') {
        formattedValue = value ? 'true' : 'false';
      } else if (typeof value === 'string') {
        formattedValue = encodeURIComponent(value);
      } else {
        formattedValue = value!.map((val) => encodeURIComponent(val)).join(',');
      }

      return `${encodeURIComponent(key)}=${formattedValue}`;
    })
    .join('&');
