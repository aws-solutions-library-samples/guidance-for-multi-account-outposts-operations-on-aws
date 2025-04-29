/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { assert } from 'https://deno.land/std@0.160.0/testing/asserts.ts';
import fc from 'https://cdn.skypack.dev/fast-check';
import { randBetween } from '../math.ts';

Deno.test('math utilities', () => {
  fc.assert(
    fc.property(
      fc.tuple(fc.integer(), fc.integer(), fc.option(fc.boolean())),
      (interval: [number, number], isInteger: boolean) => {
        const intervalIsSorted = interval[0] <= interval[1];
        const minimum = intervalIsSorted ? interval[0] : interval[1];
        const maximum = intervalIsSorted ? interval[1] : interval[0];
        const result = randBetween(interval, isInteger);
        assert(
          minimum <= result && result <= maximum,
          `minimum(${minimum}) <= result(${result}) <= maximum(${maximum})`,
        );
        if (isInteger) assert(Number.isInteger(result));
      },
    ),
  );
});
