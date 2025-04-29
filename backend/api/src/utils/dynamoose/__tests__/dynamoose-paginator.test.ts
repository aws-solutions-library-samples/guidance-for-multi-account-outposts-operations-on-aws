/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it, jest } from '@jest/globals';

import { dynamoosePaginator } from '../dynamoose-paginator';

const dynamoModule = require('@aws-sdk/client-dynamodb');

const testResponse: any = [{ result: 'item' }];
testResponse.lastKey = 'test'; // This is the format of the dynamoose response. An array that also has named fields.

jest.mock('@aws-sdk/client-dynamodb', () => {
  return {
    scan: jest.fn(() => dynamoModule),
    startAt: jest.fn(() => dynamoModule),
    limit: jest.fn(() => dynamoModule),
    exec: jest.fn(() => testResponse),
  };
});

describe(`dynamoose-paginator`, () => {
  it(`successfully returns the function.`, () => {
    const testPaginatorProps = {
      query: dynamoModule,
      defaultMaxItems: 42,
    };
    const paginatorFunction = dynamoosePaginator(testPaginatorProps);
    expect(typeof paginatorFunction).toBe('function');
  });

  it(`successfully returns the A paginator compatible with PaginationInterceptor`, async () => {
    const testPaginatorProps = {
      query: dynamoModule,
      defaultMaxItems: 42,
    };
    const paginatorFunction: any = dynamoosePaginator(testPaginatorProps);

    const testPaginator = {
      maxItems: 4,
      nextToken: 'test',
    };
    const result = await paginatorFunction(testPaginator);
    expect(result.items).toEqual(testResponse);
    expect(result.nextToken).toEqual(testPaginator.nextToken);
  });

  it(`returns the nextToken even when a mapping function is defined`, async () => {
    const testPaginatorProps = {
      query: dynamoModule,
      defaultMaxItems: 42,
      map: () => ({ dummy: 'output' }),
    };
    const paginatorFunction: any = dynamoosePaginator(testPaginatorProps);

    const testPaginator = {
      maxItems: 4,
      nextToken: 'test',
    };
    const result = await paginatorFunction(testPaginator);
    expect(result.items).toEqual([{ dummy: 'output' }]);
    expect(result.nextToken).toEqual(testPaginator.nextToken);
  });
});
