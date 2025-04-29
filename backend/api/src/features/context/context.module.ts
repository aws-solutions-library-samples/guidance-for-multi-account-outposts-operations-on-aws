/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Module } from '@nestjs/common';

import { ContextHostModule } from './context-host.module';
import { ContextService } from './context.service';

@Module({
  imports: [ContextHostModule],
  providers: [ContextService],
  exports: [ContextService],
})
export class ContextModule {}
