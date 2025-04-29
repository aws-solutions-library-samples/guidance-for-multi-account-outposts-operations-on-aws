/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it } from '@jest/globals';

import { DynamooseTypeMap, dynamooseSubjectDetector } from '../dynamoose-subject-detector';

class DynamooseDataMapClass {
  constructor() {}
}
const dynamooseDataMap: DynamooseTypeMap = {
  dynamooseDataMapClass: DynamooseDataMapClass,
};

const testDynamooseSubjectDetectorProps = {
  mappings: dynamooseDataMap,
};

describe('dynamoose-subject-detector', () => {
  const detectorFunction = dynamooseSubjectDetector(testDynamooseSubjectDetectorProps);

  it('successfully returns detector function for CASL build method', () =>
    expect(typeof detectorFunction).toBe('function'));

  it('returns detector function which detects CASL type with originalName', () =>
    expect(detectorFunction({ constructor: { originalName: 'dynamooseDataMapClass' } })).toEqual(
      DynamooseDataMapClass,
    ));

  it('returns detector function which detects CASL type without originalName', () => {
    const dynamooseDataMap = { newName: 'dynamooseDataMapClass' };
    expect(detectorFunction({ constructor: dynamooseDataMap })).toEqual(dynamooseDataMap);
  });
});
