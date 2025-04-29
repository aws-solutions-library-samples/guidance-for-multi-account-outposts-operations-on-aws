/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

import { ContextService } from '../context';
import { Principal } from './principal';
import { RequestAuthenticator } from './request-authenticator.service';
import { RequestContext } from './request-context';

@Injectable()
export class SetupAuthContextMiddleware implements NestMiddleware {
  constructor(
    private readonly contextService: ContextService,
    private readonly requestAuthenticator: RequestAuthenticator,
  ) {}

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    res.locals.authenticated = false; // start with false;
    let principal: Principal | undefined;
    const authorizer = await this.requestAuthenticator.getAuthenticationInfo(req);

    if (authorizer) {
      const { token } = authorizer;
      principal = authorizer.principal;
      res.locals.token = token;
      res.locals.principal = principal;
      res.locals.authenticated = true;
    }

    res.locals.requestContext = RequestContext.create({
      principal,
      token: res.locals.token,
    });

    this.contextService.run(res.locals.requestContext, () => next());
  }
}
