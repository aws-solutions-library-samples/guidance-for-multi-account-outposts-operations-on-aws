/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CustomDecorator, SetMetadata } from '@nestjs/common';

export const AUTHZ_PUBLIC_TOKEN = 'authz::public';

export const Public = (): CustomDecorator => SetMetadata(AUTHZ_PUBLIC_TOKEN, 'public');
