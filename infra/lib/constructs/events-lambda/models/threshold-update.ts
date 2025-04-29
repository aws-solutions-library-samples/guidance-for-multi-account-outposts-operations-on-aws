/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export interface ThresholdUpdate {
  type: 'threshold-update';
  account: string;
}

export function isThresholdUpdate(event: unknown): event is ThresholdUpdate {
  return (event as ThresholdUpdate).type === 'threshold-update';
}
