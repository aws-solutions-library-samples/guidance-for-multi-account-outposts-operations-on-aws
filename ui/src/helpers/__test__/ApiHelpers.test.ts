/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { it, fc } from '@fast-check/jest';
import * as api from '../ApiHelpers';
import { delay } from '../BaseHelpers';
import { maybeArbitrary } from './__utils__/fc';

const options = {
  cache: 'no-cache',
  credentials: 'include',
  headers: { 'Accept': 'application/json', 'X-CSRF-Token': undefined, 'Content-Type': 'application/json' },
  mode: 'cors',
  params: undefined,
  redirect: 'follow',
  skipCsrf: undefined,
  method: 'GET',
};
const simpleObject = { a: 'b' };

const fetchThrowError = () => {
  throw new Error();
};
const toQueryStringParameter = (key: string | number | boolean, value: string | number | boolean) =>
  `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
const toPromiseResponse = (a: unknown) => Promise.resolve(a as Response);
const exponentialBackoffDelay = (retryCount: number) => Math.max(retryCount, 1) ** 2;
const prependApiUrlCurried = (a: string) => (b?: string) => ['undefined/api', a, ...(b ? [b] : [])].join('/');
const prependAuthUrl = prependApiUrlCurried('auth');

jest.mock('../BaseHelpers', () => ({
  ...jest.requireActual('../BaseHelpers'),
  delay: jest.fn(),
}));

const getMockStorage = () => ({
  length: 2,
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  key: jest.fn(),
});

describe('api', () => {
  let spy: jest.SpyInstance<Promise<Response>, [input: RequestInfo | URL, init?: RequestInit | undefined]>;

  beforeEach(() => {
    global.fetch = () => toPromiseResponse(simpleObject);
    spy = jest.spyOn(global, 'fetch');
    Object.defineProperty(global, 'sessionStorage', {
      value: getMockStorage(),
    });
  });

  describe('getApiPath', () => {
    it.prop([fc.webUrl()])('removes trailing directory delimiter from apiPath', (apiPath) => {
      api.config.apiPath = apiPath;
      expect(api.getApiPath()).toEqual(apiPath.endsWith('/') ? apiPath.slice(0, -1) : apiPath);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      api.config.apiPath = undefined as any;
    });
  });

  describe('initCsrfToken', () => {
    it.prop([fc.boolean(), fc.string()])('calls fetch with the correct parameters', async (skipCsrf, urlPath) => {
      jest.clearAllMocks();
      await api.initCsrfToken(skipCsrf, urlPath);
      const url = `undefined/${urlPath}`;
      if (skipCsrf) expect(spy).not.toHaveBeenLastCalledWith(url, options);
      else expect(spy).toHaveBeenLastCalledWith(url, options);
    });
  });

  describe('fetchJson', () => {
    it.prop([fc.lorem(), fc.lorem(), fc.webUrl()])(
      'returns fetched object using global fetch, ignoring undefined / null params',
      async (a, b, url) => {
        const params = { [a]: b, e: undefined, f: null } as Record<string, string>;
        const merged = { params };
        await expect(api.fetchJson(url, merged)).resolves.toMatchObject(simpleObject);
        expect(spy).toHaveBeenLastCalledWith(`${url}?${toQueryStringParameter(a, b)}`, { ...options, params });
      },
    );

    it.prop([fc.lorem(), fc.lorem(), fc.lorem(), fc.lorem(), fc.object(), fc.webUrl()])(
      'removes body for get requests',
      async (a, b, c, d, body, url) => {
        const params = { [a]: b, [c]: d } as Record<string, string>;
        const merged = { params, body: body as unknown as BodyInit };
        await api.fetchJson(url, merged);
        expect(spy).toHaveBeenLastCalledWith(`${url}?${toQueryStringParameter(a, b)}&${toQueryStringParameter(c, d)}`, {
          ...options,
          params,
        });
      },
    );

    it('retries maxRetryCount times with exponential backoff then fails when fetch throws an exception', async () => {
      global.fetch = fetchThrowError;
      const retriesSpy = jest.spyOn(global, 'fetch');
      await expect(api.fetchJson('foo')).rejects.toThrow();
      expect(retriesSpy).toHaveBeenCalledTimes(api.config.maxRetryCount + 1);
      [0, 1, 2, 3].forEach((retryCount) =>
        expect(delay).toHaveBeenNthCalledWith(retryCount + 1, exponentialBackoffDelay(retryCount)),
      );
    });

    it.prop([fc.lorem(), fc.integer({ min: 501 })])(
      'retries maxRetryCount times with exponential backoff then fails when fetch returns status >= 501',
      async (invalidJson: string, status: number) => {
        global.fetch = () => toPromiseResponse({ text: () => invalidJson, status });
        const retriesSpy = jest.spyOn(global, 'fetch');
        await expect(api.fetchJson('')).rejects.toEqual(new Error(invalidJson));
        expect(retriesSpy).toHaveBeenCalledTimes(api.config.maxRetryCount + 1);
        [0, 1, 2, 3].forEach((retryCount) =>
          expect(delay).toHaveBeenNthCalledWith(retryCount + 1, exponentialBackoffDelay(retryCount)),
        );
      },
    );

    it.prop([fc.lorem(), fc.integer({ min: 501 })])(
      'retries and succeeds when fetch returns status >= 501 less than maxRetryCount times',
      async (invalidJson: string, status: number) => {
        let retries = 0;
        global.fetch = () => {
          retries += 1;
          return toPromiseResponse(
            retries < api.config.maxRetryCount ? { text: () => invalidJson, status } : simpleObject,
          );
        };
        await expect(api.fetchJson('')).resolves.toEqual(simpleObject);
      },
    );

    it('retries and succeeds when fetch throws an exception less than maxRetryCount times', async () => {
      let retries = 0;
      global.fetch = () => {
        retries += 1;
        if (retries < api.config.maxRetryCount) throw new Error();
        return toPromiseResponse(simpleObject);
      };
      await expect(api.fetchJson('')).resolves.toEqual(simpleObject);
    });

    it('refreshes the token and retries successfully on 401', async () => {
      const unauthorized = { status: 401 };
      let isValidToken = false;
      global.fetch = (input) => {
        if (input === prependAuthUrl('refresh')) isValidToken = true;
        return toPromiseResponse(isValidToken ? simpleObject : unauthorized);
      };
      await expect(api.fetchJson('')).resolves.toEqual(simpleObject);
    });

    it('executes and returns text function when this is included in response', async () => {
      global.fetch = () => toPromiseResponse({ text: () => simpleObject });
      await expect(api.fetchJson('')).resolves.toEqual(simpleObject);
    });

    it.prop([fc.lorem(), fc.integer({ min: 400, max: 500 })])(
      'throws parse error when parsing text function result fails and response status is in the interval [400,500]',
      async (invalidJson: string, status: number) => {
        global.fetch = () => toPromiseResponse({ text: () => invalidJson, status });
        await expect(api.fetchJson('')).rejects.toMatchObject(new Error(invalidJson));
      },
    );

    it('throws parse error when response ok is false', async () => {
      global.fetch = () => toPromiseResponse({ ok: false });
      await expect(api.fetchJson('')).rejects.toMatchObject(new Error('Something went wrong'));
    });

    it.prop([fc.lorem()])('throws error when fetched JSON is invalid', async (invalidJson: string) => {
      global.fetch = () => toPromiseResponse(invalidJson);
      await expect(api.fetchJson('fake-url')).rejects.toMatchObject(
        new Error('The server did not return a json response.'),
      );
    });

    it('should not call initCsrfToken when skipCsrf option is true', async () => {
      const initCsrfTokenSpy = jest.spyOn(api, 'initCsrfToken');
      await api.fetchJson('fake-url', { skipCsrf: true });
      expect(initCsrfTokenSpy).not.toHaveBeenCalled();
    });

    it('should not call initCsrfToken when skipCsrf parameter is true', async () => {
      const initCsrfTokenSpy = jest.spyOn(api, 'initCsrfToken');
      await api.fetchJson('fake-url', {}, 0, false, true);
      expect(initCsrfTokenSpy).not.toHaveBeenCalled();
    });

    it('should provide the abort signal to fetch', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(api.fetchJson('/test', { signal: controller.signal }, 0, false, true)).toMatchObject({});

      expect(spy).toHaveBeenLastCalledWith('/test', { ...options, signal: controller.signal });
    });

    it('should allow blob results', async () => {
      const blob = new Blob();
      global.fetch = () => toPromiseResponse({ blob: () => blob });
      const result = await api.fetchJson('/test', { isBlob: true }, 0, false, true);

      expect(result).toEqual(blob);
    });
  });

  describe('httpApi functions', () => {
    const HttpApiFunctions: Record<string, Function> = {
      POST: api.httpApiPost,
      PUT: api.httpApiPut,
      PATCH: api.httpApiPatch,
      DELETE: api.httpApiDelete,
    };
    it.prop([
      fc.webUrl(),
      fc.constantFrom(...Object.keys(HttpApiFunctions)),
      maybeArbitrary(fc.record({ data: fc.string({ minLength: 1 }), skipCsrf: fc.boolean() })),
    ])(`calls fetch with the correct parameters`, async (urlPath: string, method, params) => {
      await HttpApiFunctions[method](urlPath, params);
      expect(spy).toHaveBeenLastCalledWith(`undefined/${urlPath}`, {
        ...options,
        body: params && JSON.stringify(params.data),
        method,
        skipCsrf: params && params.skipCsrf,
      });
    });
  });
});
