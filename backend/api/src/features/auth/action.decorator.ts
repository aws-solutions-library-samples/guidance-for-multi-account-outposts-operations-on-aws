/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CustomDecorator, SetMetadata } from '@nestjs/common';

import { AuthorizationUid } from './authorization-request';

export const AUTHZ_ACTION_TOKEN = 'authz::action';

export const Action = (id: AuthorizationUid): CustomDecorator => SetMetadata(AUTHZ_ACTION_TOKEN, id);
