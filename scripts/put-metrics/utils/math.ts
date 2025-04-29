/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const randBetween = (interval: readonly [number, number], isInteger?: boolean): number => {
  const sortedInterval = [...interval].sort();
  const result = sortedInterval[0] + Math.random() * (sortedInterval[1] - sortedInterval[0]);
  return isInteger ? Math.round(result) : result;
};
