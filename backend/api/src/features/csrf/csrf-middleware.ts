/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ForbiddenException, Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Cookie from 'cookie';
import Tokens from 'csrf';
import { NextFunction, Request, Response } from 'express';

import { ApiHandlerConfig, CsrfCookieSameSite } from '../../config/api-handler-config';
import { Boom } from '../../utils/boom';
import { RequestWithCsrf } from './request-with-csrf';

const csrfKey = '_csrf';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  private readonly tokens: Tokens;
  private readonly stage: string;
  private readonly cookieSameSite: CsrfCookieSameSite;

  constructor(configService: ConfigService<ApiHandlerConfig>) {
    this.stage = configService.getOrThrow('stage');
    this.cookieSameSite = configService.getOrThrow('csrfCookieSameSite');
    this.tokens = new Tokens();
  }

  use(req: RequestWithCsrf, res: Response, next: NextFunction) {
    let secret = this.getSecret(req);
    let token: string | undefined;
    req.csrfToken = () => {
      const sec = this.getSecret(req);
      // use cached token if secret has not changed
      if (token && sec === secret) {
        return token;
      }
      if (!sec) {
        secret = this.tokens.secretSync();
      }
      token = this.tokens.create(secret);
      this.setCookie(res, csrfKey, secret);
      return token;
    };
    if (!req.path.endsWith('/csrf') && !this.tokens.verify(secret, this.defaultValue(req))) {
      throw new ForbiddenException(Boom.safeMsg(`invalid csrf token [${req.path}]`));
    }
    next();
  }

  defaultValue(req: Request) {
    return (
      req.body?._csrf ||
      req.query?._csrf ||
      req.headers['csrf-token'] ||
      req.headers['xsrf-token'] ||
      req.headers['x-csrf-token'] ||
      req.headers['x-xsrf-token']
    );
  }

  getSecret(req: Request): string {
    return req.cookies[csrfKey];
  }

  setCookie(res: Response, name: string, val: string) {
    const data = Cookie.serialize(name, val, {
      httpOnly: true,
      secure: true,
      path: `/${this.stage}/api`, // The cookie will be posted along with all api requests
      /**
       * Using sameSite: None when Frontend and Backend are deployed via different domains.
       * To use sessionStorage, need to return Secret in response header or json response which can be accessed by caller.
       * sameSite: None is equally secure as sessionStorage implementation for csrf since validation is against the pair of csrf token and secret
       */
      sameSite: this.cookieSameSite,
    });

    const prev = res.getHeader('set-cookie') || [];
    const header = Array.isArray(prev) ? prev.concat(data) : [`${prev}`, data];

    res.setHeader('set-cookie', header);
  }
}
