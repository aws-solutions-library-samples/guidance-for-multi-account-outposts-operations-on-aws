/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it, jest } from '@jest/globals';
import { OptimisticLockingMutator } from '../optimistic-locking-mutator';

jest.mock('nestjs-dynamoose', () => {
  return {
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(async () => Promise.reject(new Error('ConditionalCheckFailedException'))),
  };
});
const testModel = require('nestjs-dynamoose');

const optimisticLockingMutator = new OptimisticLockingMutator(testModel);

describe(`optimistic-locking-mutator`, () => {
  describe(`create`, () => {
    it(`successfully returns the created document`, async () => {
      const testDocument = {
        rev: 1,
      };
      await optimisticLockingMutator.create(testDocument);
      expect(testModel.create).toHaveBeenCalled();
    });
  });
  describe(`update`, () => {
    it(`successfully returns the updated document`, async () => {
      const testDocKey = 'test';
      const testPartialUpdateDoc = {};
      const testRevNumber = 3;
      await optimisticLockingMutator.update(testDocKey, testPartialUpdateDoc, testRevNumber);
      expect(testModel.update).toHaveBeenCalled();
    });
  });

  describe(`delete`, () => {
    const testDocKey = 'test';
    const testRevNumber = 3;
    it(`successfully deleted the document`, async () => {
      let error;
      try {
        await optimisticLockingMutator.delete(testDocKey, testRevNumber);
      } catch (err) {
        error = err;
      }
      expect(testModel.delete).toHaveBeenCalled();
      expect(typeof error).toEqual('object');
      expect(error).toBeInstanceOf(Error);
    });
  });
});
