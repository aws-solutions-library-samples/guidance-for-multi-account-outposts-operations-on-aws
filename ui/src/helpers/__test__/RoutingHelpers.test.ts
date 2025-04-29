/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import * as fc from 'fast-check';
import _ from 'lodash/fp';
import { NavigateFunction, Location as ReactRouterLocation } from 'react-router-dom';

import {
  addQueryParams,
  createLink,
  createLinkWithSearch,
  getQueryParam,
  isAbsoluteUrl,
  navigateFn,
  removeQueryParams,
} from '../RoutingHelpers';

describe('helpers/routing', () => {
  describe('URL', () => {
    const baseUrl = 'https://foo.bar';
    const key = 'key';
    const removeKey = 'removeKey';
    const value = 'value';

    describe('getQueryParam', () => {
      it('returns the specified query parameter value', () => {
        expect(getQueryParam(new URL(`${baseUrl}?${key}=${value}`), key)).toBe(value);
      });
    });

    describe('addQueryParam', () => {
      it('adds the params map to a URL without params', () => {
        const queryObject: Record<string, string> = {
          a: '1',
          b: '2',
        };
        const queryString = _.compose(_.join('&'), _.map(_.join('=')), _.entries)(queryObject);
        expect(addQueryParams(new URL(baseUrl), queryObject).toString()).toMatch(`${baseUrl}/?${queryString}`);
      });
    });

    describe('removeQueryParams', () => {
      it('removes the specified query parameter', () => {
        const url = `${baseUrl}/?key=value`;
        expect(removeQueryParams(new URL(`${url}&${removeKey}=foo`), [removeKey]).toString()).toMatch(url);
      });
    });

    describe('isAbsoluteUrl', () => {
      it('identifies an absolute url', () => {
        expect(isAbsoluteUrl(baseUrl)).toBe(true);
      });
      it('identifies a relative url', () => {
        expect(isAbsoluteUrl('foo/bar')).toBe(false);
      });
    });
  });

  describe('createLink', () => {
    it('returns an object with pathname and hash, state from location', () => {
      fc.assert(
        fc.property(fc.string(), fc.string(), fc.object(), fc.string(), (pathname, hash, state, search) => {
          const location = { hash, state } as ReactRouterLocation;

          expect(createLink({ pathname, location, search })).toEqual({ pathname, hash, search, state });
        }),
      );
    });
  });
  describe('createLinkWithSearch', () => {
    it('returns an object with pathname and hash, state from location', () => {
      fc.assert(
        fc.property(fc.string(), fc.string(), fc.object(), fc.string(), (pathname, hash, state, search) => {
          const location = { hash, state } as ReactRouterLocation;

          expect(createLinkWithSearch({ pathname, location, search })).toEqual({
            pathname,
            hash,
            state,
            search: search || location.search,
          });
        }),
      );
    });
  });

  describe('navigateFn', () => {
    it('returns the parameter with navigate bound', () => {
      fc.assert(
        fc.property(fc.string(), fc.string(), fc.object(), (pathname, hash, state) => {
          const location = { hash, state } as ReactRouterLocation;
          const navigateMock = jest.fn() as NavigateFunction;
          navigateFn({ location, navigate: navigateMock })(pathname);
          expect(navigateMock).toHaveBeenCalledWith({
            hash,
            pathname,
            state,
          });
        }),
      );
    });
  });
});
