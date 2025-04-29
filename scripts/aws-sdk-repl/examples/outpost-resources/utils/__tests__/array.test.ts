/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { assert } from 'https://deno.land/std@0.160.0/testing/asserts.ts';
import fc from 'https://cdn.skypack.dev/fast-check';
import { filterDefined, sum, sumDefined } from '../array.ts';

Deno.test('array utilities', async (t) => {
  await t.step('sum', () =>
    fc.assert(
      fc.property(fc.array(fc.double()), (numbers: number[]) => {
        let total = 0;
        numbers.forEach((number) => (total += number));
        assert(sum(numbers) === total);
      }),
    ),
  );

  await t.step('filterDefined', () =>
    fc.assert(
      fc.property(fc.array(fc.double()), (as: unknown[]) => {
        const definedAs = filterDefined(as);
        assert(definedAs.every((a: unknown) => a != undefined));
        assert(as.every((a: unknown) => a === undefined || definedAs.includes(a)));
      }),
    ),
  );

  await t.step('sumDefined', () =>
    fc.assert(
      fc.property(fc.array(fc.option(fc.double().filter((a: number) => a !== Number.NaN))), (numbers: number[]) => {
        let total = 0;
        numbers.forEach((number) => (total += number ?? 0));
        assert(sumDefined(numbers) === total);
      }),
    ),
  );
});
