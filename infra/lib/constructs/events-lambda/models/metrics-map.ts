/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export type MetricsMap = Record<string, number>;
export type MetricsMapWithTimestamp = Record<
  string,
  {
    value: number;
    timestamp: Date;
  }
>;
