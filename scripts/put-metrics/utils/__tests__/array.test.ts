/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { assert } from 'https://deno.land/std@0.160.0/testing/asserts.ts';
import fc from 'https://cdn.skypack.dev/fast-check';
import { filterDefined, flatMapArrayPairCurried, flatMapArrayTripleCurried, sum, sumDefined } from '../array.ts';

const arrayEquals = <T>(as: T[], bs: T[]) => as.every((a, i) => a === bs[i]);

Deno.test('array utilities', async (t) => {
  await t.step('flatMapArrayPairCurried', () =>
    fc.assert(
      fc.property(fc.array(fc.anything()), fc.array(fc.anything()), (as: unknown[], bs: unknown[]) =>
        as.forEach((a) =>
          bs.forEach((b) => assert(flatMapArrayPairCurried(as)(bs).some((v) => arrayEquals(v, [a, b])))),
        ),
      ),
    ),
  );

  await t.step('flatMapArrayTripleCurried', () =>
    fc.assert(
      fc.property(
        fc.array(fc.anything()),
        fc.array(fc.anything()),
        fc.array(fc.anything()),
        (as: unknown[], bs: unknown[], cs: unknown[]) =>
          as.forEach((a) =>
            bs.forEach((b) =>
              cs.forEach((c) => assert(flatMapArrayTripleCurried(as)(bs)(cs).some((v) => arrayEquals(v, [a, b, c])))),
            ),
          ),
      ),
    ),
  );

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
      fc.property(fc.array(fc.option(fc.double())), (numbers: number[]) => {
        let total = 0;
        numbers.forEach((number) => (total += number ?? 0));
        assert(sumDefined(numbers) === total);
      }),
    ),
  );
});
