/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export interface ScheduledCheck {
  type: 'scheduled-check';
  account: string;
}

export function isScheduledCheck(event: unknown): event is ScheduledCheck {
  return (event as ScheduledCheck).type === 'scheduled-check';
}
