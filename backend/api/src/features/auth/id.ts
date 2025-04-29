/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { AuthorizationUid } from './authorization-request';

// biome-ignore lint/complexity/noStaticOnlyClass:
export class Id {
  static get currentUser() {
    return '#currentUserId';
  }

  static param(name: string) {
    return `:${name}`;
  }

  static query(name: string) {
    return `?${name}`;
  }

  static get any() {
    return '*';
  }

  static where(id: AuthorizationUid) {
    return new IdHelper(id);
  }
}

class IdHelper {
  constructor(private readonly id: AuthorizationUid) {}

  eq(other: AuthorizationUid) {
    return this.id.type === other.type && this.id.id === other.id;
  }

  in(...others: AuthorizationUid[]) {
    return others.some((other) => this.eq(other));
  }

  is(type: string) {
    return this.id.type === type;
  }
}
