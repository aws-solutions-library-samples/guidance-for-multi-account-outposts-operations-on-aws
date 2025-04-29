/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { assertEquals } from 'https://deno.land/std@0.160.0/testing/asserts.ts';
import { difference } from 'https://deno.land/std@0.160.0/datetime/mod.ts';
import { slidingWindows } from 'https://deno.land/std@0.160.0/collections/sliding_windows.ts';
import fc from 'https://cdn.skypack.dev/fast-check';
import {
  daysToMilliseconds,
  getDates,
  hoursToMilliseconds,
  minutesToMilliseconds,
  secondsToMilliseconds,
} from '../date.ts';

Deno.test('date utilities', async (t) => {
  await t.step('conversion', () =>
    fc.assert(
      fc.property(fc.integer(), (duration: number) =>
        [
          { conversionFunction: secondsToMilliseconds, expectedDuration: duration * 1000 },
          { conversionFunction: minutesToMilliseconds, expectedDuration: duration * 60000 },
          { conversionFunction: hoursToMilliseconds, expectedDuration: duration * 3600000 },
          { conversionFunction: daysToMilliseconds, expectedDuration: duration * 86400000 },
        ].every((a) => a.conversionFunction(duration) === a.expectedDuration),
      ),
    ),
  );

  await t.step('getDates', () =>
    fc.assert(
      fc.property(fc.nat({ max: 100 }), fc.nat({ max: 100 }), (daysAgo: number, stepMinutes: number) => {
        const dates = getDates(daysAgo, stepMinutes);
        const stepsPerHour = 60 / stepMinutes;
        const stepsPerDay = 24 * stepsPerHour;
        assertEquals(dates.length, stepMinutes === 0 ? 1 : Math.round(stepsPerDay * daysAgo));
        const datePairs: Date[][] = slidingWindows(dates, 2);
        datePairs.forEach((datePair: Date[]) => {
          assertEquals(difference(datePair[0], datePair[1], { units: ['minutes'] }).minutes, stepMinutes);
        });
      }),
    ),
  );
});
