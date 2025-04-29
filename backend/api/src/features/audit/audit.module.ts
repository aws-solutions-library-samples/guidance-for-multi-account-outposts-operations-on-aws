/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Module } from '@nestjs/common';

import { ContextModule } from '../context';
import { AuditHostModule } from './audit-host.module';
import { AuditWriterService } from './audit-writer.service';

@Module({
  imports: [AuditHostModule, ContextModule],
  providers: [AuditWriterService],
  exports: [AuditWriterService],
})
export class AuditModule {}
