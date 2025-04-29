/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { getCurrentInvoke } from '@codegenie/serverless-express';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

import { ApiConfig } from '../../config/api-config';
import { CookieTokenWriter, TokenReader } from './auth-cookie-helper';
import { Principal } from './principal';

export type Identity = {
  providerName?: string;
  userId?: string;
  providerType?: string;
};

export type AuthenticationInfo = {
  token: string;
  principal: Principal;
};

@Injectable()
export class RequestAuthenticator {
  protected tokenReader = new TokenReader();
  protected tokenWriter: CookieTokenWriter;
  protected readonly log = new Logger(RequestAuthenticator.name);

  constructor(protected readonly configService: ConfigService<ApiConfig>) {
    this.tokenWriter = new CookieTokenWriter(
      configService.getOrThrow('stage'),
      configService.getOrThrow('cookieSameSite'),
    );
  }

  async getAuthenticationInfo(req: Request): Promise<AuthenticationInfo | undefined> {
    const currentInvoke = getCurrentInvoke();
    const auth = currentInvoke.event?.requestContext?.authorizer;
    const token = this.tokenReader.readToken(req);

    if (!token || !auth) {
      return undefined;
    }

    return {
      principal: this.mapAuthToPrincipal(auth),
      token,
    };
  }

  protected mapAuthToPrincipal(auth: Record<string, string>): any {
    return {
      uid: auth.uid,
      username: auth.username,
      enabled: true,
      email: auth.email,
      firstName: auth.firstName,
      lastName: auth.lastName,
      userRoles: JSON.parse(auth.userRoles),
    };
  }
}
