/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * Create a construct only when it is actually needed.
 */
export class Lazy<T> {
  private _value: T | undefined;

  constructor(private readonly producer: () => T) {
    // empty
  }

  get value() {
    if (!this._value) {
      this._value = this.producer();
    }
    return this._value;
  }
}
