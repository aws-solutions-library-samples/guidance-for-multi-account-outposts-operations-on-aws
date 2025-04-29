/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export class UserRole {
  private constructor(attr: UserRole) {
    Object.assign(this, attr);
  }

  readonly id!: string;
  readonly description!: string;

  static get admin() {
    return new UserRole({ id: 'admin', description: 'Administrator' });
  }

  static get all() {
    return [UserRole.admin];
  }
}
