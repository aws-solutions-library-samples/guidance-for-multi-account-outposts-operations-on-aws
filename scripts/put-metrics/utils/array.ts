/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const flatMapArrayPairCurried =
  <T>(as: T[]) =>
  (bs: T[]): T[][] =>
    as.flatMap((a) => bs.map((b) => [a, b]));
export const flatMapArrayTripleCurried =
  <T>(as: T[]) =>
  (bs: T[]) =>
  (cs: T[]): T[][] =>
    as.flatMap((a) => bs.flatMap((b) => cs.map((c) => [a, b, c])));
export const sum = (as: number[]): number => as.reduce((previous, current) => previous + current, 0);
const isDefined = <T>(a: T | undefined): a is T => a !== undefined;
export const filterDefined = <T>(as: (T | undefined)[]): T[] => as.filter(isDefined);
export const sumDefined = (as: (number | undefined)[]): number => sum(filterDefined(as));
