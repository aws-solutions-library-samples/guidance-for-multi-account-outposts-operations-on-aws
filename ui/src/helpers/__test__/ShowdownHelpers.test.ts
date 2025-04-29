/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Showdown } from '../ShowdownHelpers';

describe('Showdown', () => {
  it('converts markdown to html', () => {
    const heading = 'heading';
    const showdown = new Showdown();
    expect(showdown.convert(`# ${heading}`, { url: 'name' })).toEqual(
      `<h1 class="ui large header clearfix"  id="${heading}">${heading}</h1>`,
    );
  });
});
