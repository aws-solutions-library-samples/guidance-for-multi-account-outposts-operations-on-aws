/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Principal } from './principal';

export class RequestContext {
  readonly principal?: Principal;
  readonly token?: string;

  static create(props: { principal?: Principal; token?: string }): RequestContext {
    return new RequestContext(props);
  }

  private constructor(props: { principal?: Principal; token?: string }) {
    this.principal = props.principal;
    this.token = props.token;
    Object.freeze(this.principal);
    Object.freeze(this.token);
    Object.freeze(this);
  }

  get authenticated() {
    return !!this.principal;
  }
}
