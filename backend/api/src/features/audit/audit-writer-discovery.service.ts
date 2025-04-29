/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DiscoveryService } from '@nestjs/core';

import { AUDIT_WRITER } from './audit-writer.decorator';
import { OnAuditEvent } from './on-audit-event';

@Injectable()
export class AuditWriterDiscoveryService implements OnApplicationBootstrap {
  private readonly log = new Logger(AuditWriterDiscoveryService.name);
  private writers: OnAuditEvent[] = [];

  constructor(private readonly discoveryService: DiscoveryService) {}

  onApplicationBootstrap() {
    const providers = this.discoveryService.getProviders();

    // Discover AuditWriters
    // Note: This doesn't work with request scoped services!
    this.writers = providers
      .filter((wrapper) => wrapper.metatype && Reflect.getMetadata(AUDIT_WRITER, wrapper.metatype))
      .map((wrapper) => {
        this.log.debug(`Discovered Audit Writer [${wrapper.name}]`);
        return wrapper.instance;
      }) as OnAuditEvent[];
  }

  get auditWriters(): OnAuditEvent[] {
    return this.writers;
  }
}
