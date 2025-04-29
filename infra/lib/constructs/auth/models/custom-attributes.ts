/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const enum CognitoCustomAttributeMode {
  /**
   * The attribute is invisible to a user and can only be read and written by an admin
   */
  ADMIN_ONLY,

  /**
   * The attribute can be read by a user but only written to by an admin
   */
  READ,

  /**
   * The attribute can be read and written by a user
   */
  READ_WRITE,
}

export const enum CognitoCustomAttributeType {
  STRING,
  NUMBER,
  DATE_TIME,
  BOOLEAN,
}

export interface CognitoCustomAttributeDefinition {
  /**
   * Read and write permissions for this attribute
   */
  mode: CognitoCustomAttributeMode;

  /**
   * The data type of this attribute
   */
  type: CognitoCustomAttributeType;
}

export interface CognitoCustomAttributes {
  [key: string]: CognitoCustomAttributeDefinition;
}
