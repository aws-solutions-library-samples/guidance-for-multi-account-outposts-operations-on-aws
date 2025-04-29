/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Id } from '../auth/id';

export const UserResource = {
  CurrentUser: { type: 'User', id: Id.currentUser }, // only works in the `@Resource` annotation!
  UrlParamUid: { type: 'User', id: Id.param('uid') },
  Uid: (uid: string) => ({ type: 'User', id: uid }),
};
