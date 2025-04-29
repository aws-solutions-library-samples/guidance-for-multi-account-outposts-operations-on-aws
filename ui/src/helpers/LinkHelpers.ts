/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const addPrefixToInternalLink = (websiteBasePath: string, href: string): string => {
  if (href.startsWith(websiteBasePath)) {
    return href.replace(/[/]{2,}/g, '/');
  }
  return `${websiteBasePath}${href}`.replace(/[/]{2,}/g, '/');
};
