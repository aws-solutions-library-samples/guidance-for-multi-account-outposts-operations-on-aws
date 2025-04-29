/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Injectable, Logger } from '@nestjs/common';

import { AuditEvent, AuditWriter, type OnAuditEvent } from './features/audit';

type AuditEventWithType = AuditEvent & { logEventType: string };

@AuditWriter()
@Injectable()
export class LogAuditWriterService implements OnAuditEvent {
  private readonly log = new Logger(LogAuditWriterService.name);

  write(auditEvent: AuditEvent) {
    if (!(auditEvent as AuditEventWithType).logEventType) {
      (auditEvent as AuditEventWithType).logEventType = 'audit';
    }
    this.log.log(auditEvent);
  }
}
