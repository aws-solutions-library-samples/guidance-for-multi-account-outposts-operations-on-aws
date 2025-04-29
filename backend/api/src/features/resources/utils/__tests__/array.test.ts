/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { fc, it } from '@fast-check/jest';
import { describe, expect } from '@jest/globals';

import { filterDefined, sum, sumDefined } from '../array';

describe('array utilities', () => {
  describe('sum', () => {
    it.prop([fc.array(fc.double())])('returns its parameter elements summed', (numbers: number[]) => {
      let total = 0;
      numbers.forEach((number) => {
        total += number;
      });
      expect(sum(numbers)).toEqual(total);
    });
  });

  describe('filterDefined', () => {
    it.prop([fc.array(fc.double())])('returns its parameter with undefined elements removed', (as: unknown[]) => {
      const definedAs = filterDefined(as);
      expect(definedAs.every((a: unknown) => a !== undefined)).toBe(true);
      expect(as.every((a: unknown) => a === undefined || definedAs.includes(a))).toBe(true);
    });
  });

  describe('sumDefined', () => {
    it.prop([fc.array(fc.option(fc.double()))])(
      'returns parameter elements summed, ignoring undefined items',
      (numbers: (number | null)[]) => {
        let total = 0;
        numbers.forEach((number: number | null) => {
          total += number ?? 0;
        });
        expect(sumDefined(numbers)).toEqual(total);
      },
    );
  });
});
