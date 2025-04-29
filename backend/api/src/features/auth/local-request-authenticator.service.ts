/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import jwt from 'jsonwebtoken';

import { ApiConfig } from '../../config/api-config';
import { AuthenticationInfo, RequestAuthenticator } from './request-authenticator.service';

@Injectable()
export class LocalRequestAuthenticator extends RequestAuthenticator {
  constructor(configService: ConfigService<ApiConfig>) {
    super(configService);
  }

  override async getAuthenticationInfo(req: Request): Promise<AuthenticationInfo | undefined> {
    const token = this.tokenReader.readToken(req);

    if (!token) {
      return undefined;
    }

    const auth = jwt.decode(token) as jwt.JwtPayload;

    const principal = this.mapAuthToPrincipal(auth);

    return { principal, token };
  }
}
