/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export enum CognitoLockoutMode {
  /**
   * In EVENTUAL mode, access tokens remain valid until they expire even if the user
   * has logged out or been disabled in Cognito. This has performance and cost
   * benefits.
   */
  EVENTUAL = 'eventual',

  /**
   * In IMMEDIATE mode, all user access is blocked immediately. If a user logs out
   * or has been disabled, a central block list is updated and then read on every
   * request. This setting will have a negative impact on performance and
   * increase costs.
   */
  IMMEDIATE = 'immediate',
}
