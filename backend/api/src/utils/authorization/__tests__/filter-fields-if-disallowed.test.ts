/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, expect, it } from '@jest/globals';

import { filterFieldsIfDisallowed } from '../filter-fields-if-disallowed';

function testCheck(item: any): boolean {
  if (item === 'userRole') {
    return false;
  }
  return true;
}
const testProps = {
  fieldsToCheck: ['username', 'email', 'enabled', 'userRole'],
  isAllowed: testCheck,
};
describe(`filter-fields-if-disallowed`, () => {
  it(`successfully returns a function that filters fields which are not allowed`, () => {
    const testOmitFunction = filterFieldsIfDisallowed(testProps);
    expect(typeof testOmitFunction).toBe('function');
  });
});
