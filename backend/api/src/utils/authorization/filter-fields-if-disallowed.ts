/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import omit from 'lodash/omit';

export interface FilterFieldsIfDisallowedProps<T> {
  /**
   * The fields that will be checked against permissions
   */
  fieldsToCheck: (keyof T)[];

  /**
   * Function that should return `true` if a field is allowed.
   * If this function returns `false`, that field will be filtered out
   */
  isAllowed: (field: keyof T) => boolean;
}

/**
 * Filters fields from an object if a field is not allowed.
 *
 * @returns Function that filters fields which are not allowed.
 */
export function filterFieldsIfDisallowed<T extends object>(
  props: FilterFieldsIfDisallowedProps<T>,
): (item: T) => Partial<T> {
  const fieldsToOmit: (keyof T)[] = [];
  props.fieldsToCheck.forEach((fieldToCheck) => {
    if (!props.isAllowed(fieldToCheck)) {
      fieldsToOmit.push(fieldToCheck);
    }
  });
  return (item: T) => omit(item, fieldsToOmit) as Partial<T>;
}
