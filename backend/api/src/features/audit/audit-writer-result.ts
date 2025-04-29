/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { AuditEvent } from './audit-event';

export interface AuditWriterResultSuccess {
  status: 'success';
  auditEvent: AuditEvent;
}

export interface AuditWriterResultUnknown {
  status: 'unknown';
}

export type AuditWriterResult = AuditWriterResultSuccess | AuditWriterResultUnknown;
