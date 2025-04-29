/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export interface UserData {
  uuid: string;
  uid: string;
  firstName?: string;
  lastName?: string;
  username: string;
  email: string;
  enabled: boolean;
  userRoles: string[];
  claims: Record<string, string>;
  createdBy?: string;
  updatedBy?: string;
}

export interface UserForm {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  userRoles: string[];
  enabled: boolean;
  claims: Record<string, string>;
}
