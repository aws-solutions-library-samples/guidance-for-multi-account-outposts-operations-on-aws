/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { SideNavigationProps } from '@cloudscape-design/components/side-navigation';
import { addPrefixToInternalLink } from './LinkHelpers';

export const isExternalLinkMenuItem = (item: SideNavigationProps.Item): boolean =>
  'external' in item && !!item.external;

export const isLinkMenuItem = (item: SideNavigationProps.Item): boolean => 'href' in item;

export const hasBaseNamePrefix = (websiteBasePath: string, item: SideNavigationProps.Item): boolean =>
  'href' in item && item.href.startsWith(websiteBasePath);

export const addPrefixToMenuItemLink = (
  websiteBasePath: string,
  item: SideNavigationProps.Link,
): SideNavigationProps.Link => {
  item.href = addPrefixToInternalLink(websiteBasePath, item.href);

  return item;
};

// this function adds the prefix url to the link menu items
export const addPrefixToMenuItems = (
  websiteBasePath: string,
  items: SideNavigationProps.Item[],
): SideNavigationProps.Item[] => {
  const menuItemWithPrefix: SideNavigationProps.Item[] = [];
  for (const item of items) {
    let transformedItem: SideNavigationProps.Item = {
      ...item,
    };
    // update children
    if ('items' in transformedItem) {
      transformedItem.items = addPrefixToMenuItems(
        websiteBasePath,
        transformedItem.items as SideNavigationProps.Item[],
      );
    }
    // add the prefix if not present and is not an external link
    if (
      isLinkMenuItem(transformedItem) &&
      !isExternalLinkMenuItem(transformedItem) &&
      !hasBaseNamePrefix(websiteBasePath, transformedItem)
    ) {
      transformedItem = addPrefixToMenuItemLink(websiteBasePath, transformedItem as SideNavigationProps.Link);
    }
    menuItemWithPrefix.push(transformedItem);
  }

  return menuItemWithPrefix;
};
