/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Module } from '@nestjs/common';

import { AuditModule } from '../audit';
import { AuthModule } from '../auth';
import { ContextModule } from '../context';
import { UserManagerService } from './user-manager.service';
import { UserReaderController } from './user-reader.controller';
import { UserRolesController } from './user-roles.controller';

@Module({
  imports: [ContextModule, AuditModule, AuthModule],
  controllers: [UserReaderController, UserRolesController],
  providers: [UserManagerService],
})
export class UserManagementModule {}
