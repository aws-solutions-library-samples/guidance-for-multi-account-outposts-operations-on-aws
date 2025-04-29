/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export interface AuthorizationUid<EntityType extends string = string> {
  type: EntityType;
  id: string;
}

export interface AuthorizationEntity<Attributes extends object = Record<string, unknown>> {
  uid: AuthorizationUid;
  attrs?: Attributes;
  parents?: AuthorizationUid[];
}

export interface AuthorizationRequest<Context extends object = Record<string, unknown>> {
  principal: AuthorizationUid;
  action: AuthorizationUid;
  resource: AuthorizationUid;
  entities?: AuthorizationEntity[];
  context?: Context;
}
