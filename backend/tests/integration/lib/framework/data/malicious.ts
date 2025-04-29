/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const malicious = {
  /**
   * Malicious injection for Cross-Site-Scripting attacks
   *
   * Does not have a closing tag (</script>) intentionally so that it doesn't get
   * a routing error instead when put into the URL (since / is not url encoded) resulting in
   * a 404 instead of catching the XSS attempt.
   */
  xss: `<script>alert('xss')`,

  /**
   * Long number, use for body fields or query params to test API limits
   */
  longNumber: '9'.repeat(2 ** 25),

  /**
   * Long string, use for body fields or query params to test API limits
   */
  longString: 'a'.repeat(2 ** 20),
};
