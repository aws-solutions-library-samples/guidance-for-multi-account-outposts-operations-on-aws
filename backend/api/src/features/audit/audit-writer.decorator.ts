/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SetMetadata } from '@nestjs/common';

export const AUDIT_WRITER = 'AuditWriter';

export const AuditWriter = () => SetMetadata(AUDIT_WRITER, true);
