/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthorizationService } from './authorization.service';
import { ApiConfig } from './config/api-config';
import { configEnvLoader } from './config/util/config-env-loader';
import { AuthModule } from './features/auth';
import { CsrfModule } from './features/csrf';
import { ResourcesModule } from './features/resources/modules/resources.module';
import { UserManagementModule } from './features/user-management';
import { LogAuditWriterService } from './log-audit-writer.service';

@Module({
  imports: [
    ConfigModule.forRoot({ cache: true, isGlobal: true, load: [configEnvLoader(ApiConfig)] }),
    AuthModule.forRoot({ authorizationProvider: AuthorizationService }),
    CsrfModule,
    UserManagementModule,
    ResourcesModule,
  ],
  providers: [LogAuditWriterService],
})
export class ApiHandlerModule {}
