/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Controller, Get, UnauthorizedException } from '@nestjs/common';

import { Action } from '../auth/action.decorator';
import { Resource } from '../auth/resource.decorator';
import { ContextService } from '../context';
import { UserManagerService } from './user-manager.service';
import { UserAction } from './user.actions';
import { UserResource } from './user.resources';

@Controller('/user')
export class UserReaderController {
  constructor(
    private readonly userManagerService: UserManagerService,
    private readonly contextService: ContextService,
  ) {}

  @Get()
  @Action(UserAction.Read)
  @Resource(UserResource.CurrentUser)
  async getUser() {
    const context = this.contextService.context;

    if (!context?.token || !context.principal) {
      throw new UnauthorizedException();
    }

    const user = await this.userManagerService.getUser({ token: context.token, principal: context.principal });
    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }
}
