/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { fc, it } from '@fast-check/jest';
import { beforeEach, describe, expect } from '@jest/globals';
import { MaskSensitiveFields } from '../mask-sensitive-fields';
import { nonIntegerString, sensitiveFields } from './utils/arbitraries';
import { regularFieldKey, sensitiveFieldsMasked } from './utils/mask';

describe('MaskSensitiveFields', () => {
  let mask: MaskSensitiveFields;

  beforeEach(() => {
    mask = new MaskSensitiveFields();
  });

  it('returns an object with no sensitive fields', () =>
    expect(
      mask.maskDeep({
        sub: {
          sub: { plain: 'field' },
        },
        nullField: null,
        undefField: undefined,
      }),
    ).toEqual({
      sub: {
        sub: { plain: 'field' },
      },
      nullField: null,
      undefField: undefined,
    }));

  it('masks default fields', () =>
    expect(
      mask.maskDeep({
        sub: {
          sub: {
            'x-amz-security-token': 'value',
            user: 'secret',
            accessKey: 'key',
            password: 'pwd',
          },
        },
      }),
    ).toEqual({
      sub: {
        sub: {
          accessKey: '****',
          password: '****',
          user: '****',
          'x-amz-security-token': '****',
        },
      },
    }));

  it('masks custom fields', () => {
    const maskCustom = new MaskSensitiveFields(['testSecret']);

    expect(
      maskCustom.maskDeep({
        sub: {
          sub: {
            sub: {
              sub: { testSecret: 'field' },
            },
          },
        },
      }),
    ).toEqual({
      sub: {
        sub: {
          sub: {
            sub: { testSecret: '****' },
          },
        },
      },
    });
  });

  it('handles circular objects', () => {
    const circle = {
      sub: { plain: 'field' },
    };

    (circle as any).circle = circle;

    expect(mask.maskDeep(circle)).toEqual({
      sub: { plain: 'field' },
      circle: '[circular]',
    });
  });

  it.prop([fc.object()])('returns objects and stringified objects unchanged given no sensitive fields', (message) => {
    const oString = JSON.stringify(message);
    expect(mask.maskDeep(oString)).toEqual(oString);
    expect(mask.maskDeep(message)).toEqual(message);
  });

  it.prop([sensitiveFields(regularFieldKey)])(
    'masks only sensitive fields in objects and stringified objects',
    (message) => {
      const expected = sensitiveFieldsMasked(message, regularFieldKey);
      expect(mask.maskDeep(JSON.stringify(message))).toEqual(JSON.stringify(expected));
      expect(mask.maskDeep(message)).toEqual(expected);
    },
  );

  it.prop([nonIntegerString])('returns strings unchanged if they are not valid json', (message) =>
    expect(mask.maskDeep(message)).toEqual(message),
  );
});
