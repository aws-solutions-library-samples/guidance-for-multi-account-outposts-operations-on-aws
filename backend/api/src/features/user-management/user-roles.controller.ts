/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Controller, Get } from '@nestjs/common';

import { UserRole } from '../../models/user-role';
import { Action } from '../auth/action.decorator';
import { Resource } from '../auth/resource.decorator';
import { UserRoleAction } from './user-role.actions';
import { UserResource } from './user.resources';

@Controller('/user-roles')
export class UserRolesController {
  @Get()
  @Action(UserRoleAction.List)
  @Resource(UserResource.CurrentUser)
  async getUserRoles() {
    return { items: UserRole.all };
  }
}
