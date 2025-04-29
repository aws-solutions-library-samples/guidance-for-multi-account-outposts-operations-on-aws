/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable prefer-regex-literals */
import { it, fc } from '@fast-check/jest';
import _ from 'lodash/fp';
import {
  childrenArrayToMap,
  chopRight,
  consolidateToMap,
  generateId,
  isFloat,
  mapToArray,
  niceNumber,
  nicePrice,
  parseError,
  plural,
  removeNulls,
  swallowError,
  toUTCDate,
  validRegions,
} from '../BaseHelpers';

describe('helpers/utils', () => {
  const neq = _.compose(_.negate, _.eq);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const toMap = (object: Record<string, any>) => new Map(Object.entries(object));
  const property = 'property';
  const getMap = () =>
    toMap({
      a: {
        [property]: 1,
      },
      b: {
        [property]: 2,
      },
      c: {
        [property]: 3,
      },
      d: {
        [property]: 4,
      },
    });

  describe('mapToArray', () => {
    it('returns an array containing map values', () => {
      const map = getMap();
      expect(mapToArray(map)).toEqual(Array.from(map.values()));
    });
    it('is idempotent', () => {
      const map = getMap();
      mapToArray(map);
      expect(map).toEqual(getMap());
    });
  });

  describe('parseError', () => {
    it('maps parameter to Error', () => {
      const object = {
        message: 'message',
        code: 400,
        status: 'status',
        requestId: 'requestId',
      };
      const err = parseError(object);
      expect(err).toBeInstanceOf(Error);
      expect(err).toMatchObject(object);
    });
  });

  describe('swallowError', () => {
    it('returns a Promise resolved', () => {
      const object = {
        message: 'message',
        code: 400,
        status: 'status',
        requestId: 'requestId',
      };
      const promise = new Promise((resolve) => {
        resolve(object);
      });
      expect(swallowError(promise)).toMatchObject(promise);
    });
    it('returns a thrown Error resolved', async () => {
      const error = new Error();
      const promise = new Promise(() => {
        throw error;
      });
      await expect(swallowError(promise, _.identity)).resolves.toMatchObject(error);
    });
  });

  describe('niceNumber', () => {
    it.each`
      string        | expected
      ${undefined}  | ${'N/A'}
      ${''}         | ${'N/A'}
      ${'10000.23'} | ${'10,000'}
    `('formats $string as $expected', ({ string, expected }) => {
      expect(niceNumber(string)).toBe(expected);
    });
  });

  describe('nicePrice', () => {
    it.each`
      string        | expected
      ${undefined}  | ${'N/A'}
      ${''}         | ${'N/A'}
      ${'10000.23'} | ${'10,000.23'}
    `('formats $string as $expected', ({ string, expected }) => {
      expect(nicePrice(string)).toBe(expected);
    });
  });

  describe('plural', () => {
    it.each`
      singleStr             | pluralStr              | count | expected
      ${'governor-general'} | ${'governors-general'} | ${1}  | ${'governor-general'}
      ${'governor-general'} | ${'governors-general'} | ${2}  | ${'governors-general'}
    `('formats $count $singleStr as $expected', ({ singleStr, pluralStr, count, expected }) => {
      expect(plural(`${singleStr}`, `${pluralStr}`, Number(count))).toBe(expected);
    });
  });

  describe('consolidateToMap', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mergeExistingFn = (object: any, value: any) => {
      object[property] = value[property];
    };
    const itemsArray = [
      { id: 'b', [property]: 22 },
      { id: 'd', [property]: 44 },
      { id: 'e', [property]: 66 },
    ];
    const expectedShouldAppendFalse = {
      b: {
        [property]: 22,
      },
      d: {
        [property]: 44,
      },
      e: {
        id: 'e',
        [property]: 66,
      },
    };
    it('merges/adds array members in/not in in map & removes map members not in array when shouldAppend is false', () => {
      const map = getMap();
      consolidateToMap(map, itemsArray, mergeExistingFn);
      expect(map).toEqual(toMap(expectedShouldAppendFalse));
    });
    it('does not remove map members not in array when shouldAppend', () => {
      const map = getMap();
      consolidateToMap(map, itemsArray, mergeExistingFn, 'id', true);
      expect(map).toEqual(
        toMap({
          ...expectedShouldAppendFalse,
          a: {
            [property]: 1,
          },
          c: {
            [property]: 3,
          },
        }),
      );
    });
  });

  describe('removeNulls', () => {
    it('returns undefined as empty', () => {
      expect(removeNulls(undefined)).toEqual({});
    });
    it('removes only null properties', () => {
      const objectWithNulls = {
        a: 1,
        b: null,
        c: 3,
      };
      expect(removeNulls(objectWithNulls)).toEqual({ a: 1, c: 3 });
    });
  });

  describe('chopRight', () => {
    it.prop([fc.string(), fc.string()])(
      'removes second parameter from end of first iff it exists',
      (a, b) => chopRight(a + b, b) === a,
    );
  });

  describe('isFloat', () => {
    it.prop([fc.double({ min: 0.1, max: 1000000.1 })])('returns true iff parameter is float', isFloat);
    it.prop([fc.integer()])('returns false iff parameter is integer', _.negate(isFloat));
  });

  describe('childrenArrayToMap', () => {
    it('returns an object containing first keys of parameter array mapped to values', () => {
      expect(
        childrenArrayToMap([
          {
            x: 1,
            y: 2,
          },
          {
            z: 'a',
          },
        ]),
      ).toEqual({ x: 1, z: 'a' });
    });
  });

  describe('generateId', () => {
    it.prop([fc.lorem()])('returns an ID in correct format', (a) =>
      new RegExp(/.*_\d+_\d+?_\d+?$/).test(generateId(a)),
    );
    it.prop([fc.lorem()])('returns a different ID each time it is called', (a) => neq(generateId(a))(generateId(a)));
  });

  describe('toUTCDate', () => {
    it.prop([
      fc.object({
        values: [fc.boolean(), fc.integer(), fc.double(), fc.string().filter(_.endsWith('Z'))],
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ])('returns non-strings and strings ending with Z unchanged', (a) => toUTCDate(a as any) === (a as any));
    it.prop([fc.string({ minLength: 1 }).filter(_.negate(_.endsWith('Z')))])(
      'returns non-empty strings with Z appended if this does not already exist',
      (a) => toUTCDate(a) === `${a}Z`,
    );
  });

  describe('validRegions', () => {
    it('returns correct regions sorted', () => {
      expect(validRegions()).toEqual([
        'ap-east-1',
        'ap-northeast-1',
        'ap-northeast-2',
        'ap-northeast-3',
        'ap-south-1',
        'ap-southeast-1',
        'ap-southeast-2',
        'ca-central-1',
        'cn-north-1',
        'cn-northwest-1',
        'eu-central-1',
        'eu-north-1',
        'eu-west-1',
        'eu-west-2',
        'eu-west-3',
        'me-south-1',
        'sa-east-1',
        'us-east-1',
        'us-east-2',
        'us-gov-east-1',
        'us-gov-west-1',
        'us-west-1',
        'us-west-2',
      ]);
    });
  });
});
