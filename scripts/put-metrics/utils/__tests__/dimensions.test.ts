/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  assert,
  assertArrayIncludes,
  assertEquals,
  assertNotStrictEquals,
} from 'https://deno.land/std@0.160.0/testing/asserts.ts';
import fc from 'https://cdn.skypack.dev/fast-check';
import { reorderDimensions } from '../dimensions.ts';
import { Dimension } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';

const dimensions = ['VolumeType', 'Account', 'AccountId', 'InstanceFamily', 'InstanceType', 'OutpostId'];
const toDimension = (dimension: string) => ({
  Name: dimension,
  Value: dimension,
});
const toDimensionsArray = (dimensions: string[]): Dimension[] => {
  return dimensions.map(toDimension);
};
const indexOf = (dimensions: Dimension[], dimensionName: string) =>
  dimensions.findIndex((dimension) => dimension.Name === dimensionName);

Deno.test('dimension utilities', async (t) => {
  await t.step('reorders shuffled array of dimensions to place Account at the head', () =>
    fc.assert(
      fc.property(fc.shuffledSubarray(dimensions).map(toDimensionsArray), (shuffledDimensions: Dimension[]) =>
        assert(indexOf(reorderDimensions(shuffledDimensions), 'Account') <= 0),
      ),
    ),
  );

  await t.step(
    'reorders shuffled array of dimensions to place OutpostId at the head, or behind Account if this is present',
    () =>
      fc.assert(
        fc.property(
          fc
            .shuffledSubarray(dimensions)
            .filter((subarray: string[]) => subarray.includes('OutpostId'))
            .map(toDimensionsArray),
          (shuffledDimensions: Dimension[]) => {
            const reorderedDimensions = reorderDimensions(shuffledDimensions);
            const expectedIndex = indexOf(reorderedDimensions, 'Account') === -1 ? 0 : 1;
            assertEquals(indexOf(reorderedDimensions, 'OutpostId'), expectedIndex);
          },
        ),
      ),
  );

  await t.step('reorders shuffled array of dimensions without removing dimensions', () =>
    fc.assert(
      fc.property(fc.shuffledSubarray(dimensions).map(toDimensionsArray), (shuffledDimensions: Dimension[]) =>
        assertArrayIncludes(reorderDimensions(shuffledDimensions), shuffledDimensions),
      ),
    ),
  );

  await t.step('reorders shuffled array of dimensions without adding dimensions', () =>
    fc.assert(
      fc.property(fc.shuffledSubarray(dimensions).map(toDimensionsArray), (shuffledDimensions: Dimension[]) =>
        assertArrayIncludes(shuffledDimensions, reorderDimensions(shuffledDimensions)),
      ),
    ),
  );

  await t.step('reorders shuffled array of dimensions that is a copy rather than a mutation of the original', () =>
    fc.assert(
      fc.property(fc.shuffledSubarray(dimensions).map(toDimensionsArray), (shuffledDimensions: Dimension[]) =>
        assertNotStrictEquals(shuffledDimensions, reorderDimensions(shuffledDimensions)),
      ),
    ),
  );
});
