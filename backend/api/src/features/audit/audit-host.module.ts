/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Global, Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';

import { ContextModule } from '../context';
import { AuditWriterDiscoveryService } from './audit-writer-discovery.service';

@Global()
@Module({
  imports: [ContextModule, DiscoveryModule],
  providers: [AuditWriterDiscoveryService],
  exports: [AuditWriterDiscoveryService],
})
export class AuditHostModule {}
