/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { MetricsMap } from '../models/metrics-map';

export const addMetricMaps = (a: MetricsMap, b: MetricsMap): MetricsMap =>
  Object.keys(b).reduce((prev, key) => ({ ...prev, [key]: (a[key] ?? 0) + (b[key] ?? 0) }), a);
