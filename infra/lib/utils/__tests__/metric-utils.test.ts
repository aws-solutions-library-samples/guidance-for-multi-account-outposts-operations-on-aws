/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable arrow-body-style */
import { it, fc } from '@fast-check/jest';
import { reorderDimensionsMap } from '../metric-utils';

const dimensions = ['VolumeType', 'Account', 'AccountId', 'InstanceFamily', 'InstanceType', 'OutpostId'];
const toDimensionsMaps = (dimensions: string[]) => {
  const dimensionsMap = dimensions
    .map((dimension: string) => ({ [dimension]: dimension }))
    .reduce((previous, current) => ({ ...previous, ...current }), {});
  const reorderedDimensionsMap = reorderDimensionsMap(dimensionsMap);
  return { dimensionsMap, reorderedDimensionsMap };
};
const indexOf = (a: object, key: string): number => Object.keys(a).indexOf(key);

describe('reorderDimensionsMap', () => {
  it.prop([fc.shuffledSubarray(dimensions)])(
    'reorders shuffled array of dimensions to place Account at the head',
    (shuffledDimensions: string[]) => {
      const { reorderedDimensionsMap } = toDimensionsMaps(shuffledDimensions);
      expect(indexOf(reorderedDimensionsMap, 'Account')).toBeLessThanOrEqual(0);
    },
  );

  it.prop([fc.shuffledSubarray(dimensions).filter((subarray: string[]) => subarray.includes('OutpostId'))])(
    'reorders shuffled array of dimensions to place OutpostId at the head, or behind Account if this is present',
    (shuffledDimensions: string[]) => {
      const { reorderedDimensionsMap } = toDimensionsMaps(shuffledDimensions);
      expect(indexOf(reorderedDimensionsMap, 'OutpostId')).toBe(
        indexOf(reorderedDimensionsMap, 'Account') === -1 ? 0 : 1,
      );
    },
  );

  it.prop([fc.shuffledSubarray(dimensions)])(
    'reorders shuffled array of dimensions without adding or removing dimensions',
    (shuffledDimensions: string[]) => {
      const { dimensionsMap, reorderedDimensionsMap } = toDimensionsMaps(shuffledDimensions);
      expect(reorderedDimensionsMap).toEqual(dimensionsMap);
    },
  );

  it.prop([fc.shuffledSubarray(dimensions)])(
    'reorders shuffled array of dimensions that is a copy rather than a mutation of the original',
    (shuffledDimensions: string[]) => {
      const { dimensionsMap, reorderedDimensionsMap } = toDimensionsMaps(shuffledDimensions);
      expect(reorderedDimensionsMap).not.toBe(dimensionsMap);
    },
  );
});
