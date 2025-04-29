/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const sum = (as: number[]): number => as.reduce((previous, current) => previous + current, 0);
const isDefined = <T>(a: T | undefined | null): a is T => a !== undefined;
export const filterDefined = <T>(as: (T | undefined | null)[]): T[] => as.filter(isDefined);
export const sumDefined = (as: (number | undefined | null)[]): number => sum(filterDefined(as));
