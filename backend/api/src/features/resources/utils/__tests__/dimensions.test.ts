/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { Dimension } from '@aws-sdk/client-cloudwatch';
import { fc, it } from '@fast-check/jest';
import { describe, expect } from '@jest/globals';

import { getDimensions, getDimensionValueCurried, toDimensionCurried, toDimensions, toId } from '../dimensions';

const dimensionsWithUniqueNamesArbitrary = fc
  .array(
    fc.record({
      Name: fc.lorem(),
      Value: fc.string(),
    }),
  )
  .filter((dimensions: Dimension[]) =>
    dimensions.every(({ Name }: Dimension) => dimensions.filter((a) => a.Name === Name).length === 1),
  );
const metricNameArbitrary = fc.constantFrom(
  'AccountUsedBytes',
  'UsedInstanceType_Count',
  'AccountUsedBytes',
  'EBSVolumeTypeCapacityUtilizationGB',
);

describe('dimension utilities', () => {
  describe('toId', () => {
    it.prop([fc.string(), dimensionsWithUniqueNamesArbitrary])(
      `returns an id without the following characters: '-', '.', '|', ' '`,
      (metricName: string, dimensions: Dimension[]) => expect(toId(metricName, dimensions)).not.toMatch(/[-.| ]/),
    );
    it.prop([fc.string(), dimensionsWithUniqueNamesArbitrary])(
      'returns a lower case id',
      (metricName: string, dimensions: Dimension[]) =>
        expect(toId(metricName, dimensions)).toEqual(toId(metricName, dimensions).toLowerCase()),
    );
    it.prop([metricNameArbitrary])(
      'returns a lower case metric name plus undefined if dimensions is undefined',
      (metricName: string) => expect(toId(metricName)).toEqual(`${metricName.toLowerCase()}undefined`),
    );
    it.prop([
      metricNameArbitrary,
      fc.array(
        fc.record({
          Name: fc.constant('Account'),
          // The toId function returns Name, Value concatenated. Name is always 'account', so
          // value cannot start with 'id' since this would cause toId to return 'accountid' regardless of whether
          // metricName is/is not AccountUsedBytes and hence invalidate the test
          Value: fc.string().filter((a: string) => !a.toLowerCase().startsWith('id')),
        }),
        { minLength: 1 },
      ),
    ])(
      'returns an id with Account converted to accountid/account if metricName is/is not AccountUsedBytes',
      (metricName: string, dimensions: Dimension[]) => {
        const id = toId(metricName, dimensions);
        if (metricName === 'AccountUsedBytes') expect(id).toContain('accountid');
        else {
          expect(id).toContain('account');
          expect(id).not.toContain('accountid');
        }
      },
    );
  });

  describe('getDimensionValueCurried', () => {
    it.prop([dimensionsWithUniqueNamesArbitrary])(
      'returns Value property of dimensions element named dimensionName, given uniquely named Dimensions',
      (dimensions: Dimension[]) => {
        dimensions.forEach((dimension: Dimension) =>
          expect(getDimensionValueCurried(dimension.Name!)(dimensions)).toEqual(dimension.Value),
        );
      },
    );
  });

  describe('toDimensionCurried', () => {
    it.prop([fc.string(), fc.string()])('returns its parameters as Dimension', (Name: string, Value: string) =>
      expect(toDimensionCurried(Name)(Value)).toStrictEqual({ Name, Value }),
    );
  });

  describe('toDimensions', () => {
    it.prop([fc.string(), fc.array(fc.string())])(
      'returns its Values parameter mapped to Dimensions with specified Name',
      (Name: string, Values: string[]) => {
        const dimensions = toDimensions(Name)(Values);
        expect(dimensions.every((dimension) => dimension.Name === Name)).toBe(true);
        expect(dimensions.map((dimension) => dimension.Value)).toEqual(Values);
      },
    );
  });

  describe('toOutpostIds', () => {
    const toNameValueCurried = (Name: string) => (Value: string) => ({ Name, Value });
    it.prop([fc.array(fc.string()), fc.array(fc.string()), fc.array(fc.string()), fc.array(fc.string())])(
      'returns its parameters mapped to Outpost, account, volume type and instance type Dimensions',
      (outpostIds: string[], accountIds: string[], volumeTypes: string[], instanceTypes: string[]) => {
        const {
          outpostDimensions,
          accountDimensions,
          instanceTypeDimensions,
          volumeTypeDimensions,
          toOutpostDimensionPairs,
          outpostAccountDimensions,
          outpostInstanceTypeDimensions,
          outpostVolumeTypeDimensions,
          outpostAccountInstanceTypeDimensions,
        } = getDimensions(outpostIds, accountIds, volumeTypes, instanceTypes);
        expect(outpostDimensions).toEqual(outpostIds.map(toNameValueCurried('OutpostId')));
        expect(accountDimensions).toEqual(accountIds.map(toNameValueCurried('Account')));
        expect(instanceTypeDimensions).toEqual(instanceTypes.map(toNameValueCurried('InstanceType')));
        expect(volumeTypeDimensions).toEqual(volumeTypes.map(toNameValueCurried('VolumeType')));
        const expectedOutpostAccountDimensions = outpostDimensions.flatMap((a) => accountDimensions.map((b) => [a, b]));
        expect(toOutpostDimensionPairs(accountDimensions)).toEqual(expectedOutpostAccountDimensions);
        expect(outpostAccountDimensions).toEqual(expectedOutpostAccountDimensions);
        expect(outpostInstanceTypeDimensions).toEqual(
          outpostDimensions.flatMap((a) => instanceTypeDimensions.map((b) => [a, b])),
        );
        expect(outpostVolumeTypeDimensions).toEqual(
          outpostDimensions.flatMap((a) => volumeTypeDimensions.map((b) => [a, b])),
        );
        expect(outpostAccountInstanceTypeDimensions).toEqual(
          outpostDimensions.flatMap((a) =>
            accountDimensions.flatMap((b) => instanceTypeDimensions.map((c) => [a, b, c])),
          ),
        );
      },
    );
  });
});
