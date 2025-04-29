/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { it, fc } from '@fast-check/jest';
import { addUser, updateUser } from '../UsersApi';

describe('Users api', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let options: any;

  const spyFetch = () => {
    global.fetch = () => Promise.resolve({ a: 'b' }) as unknown as Promise<Response>;
    return jest.spyOn(global, 'fetch');
  };

  beforeEach(() => {
    options = {
      cache: 'no-cache',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'X-CSRF-Token': undefined,
        'Content-Type': 'application/json',
      },
      mode: 'cors',
      params: undefined,
      redirect: 'follow',
      skipCsrf: undefined,
    };
  });

  describe('addUser', () => {
    it.prop([fc.string({ minLength: 1 }), fc.string({ minLength: 1 })])(
      'calls fetch with the correct parameters',
      async () => {
        const spy = spyFetch();
        await addUser({});
        expect(spy).toHaveBeenLastCalledWith(`/api/users`, {
          body: '{}',
          ...options,
          method: 'POST',
          params: {},
        });
      },
    );
  });

  describe('updateUser', () => {
    it.prop([fc.string({ minLength: 1 }), fc.string({ minLength: 1 })])(
      'calls fetch with the correct parameters',
      async () => {
        const spy = spyFetch();
        await updateUser({ uid: 'undefined', firstName: 'John', lastName: 'Snow' });
        expect(spy).toHaveBeenLastCalledWith('/api/users/undefined', {
          ...options,
          body: JSON.stringify({ firstName: 'John', lastName: 'Snow' }),
          method: 'PUT',
          params: {},
        });
      },
    );
  });
});
