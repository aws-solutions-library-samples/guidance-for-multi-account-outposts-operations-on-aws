/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

import { JwtService } from '@nestjs/jwt';
import { ApiConfig } from '../../config/api-config';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<ApiConfig>,
  ) {}

  async startAuthentication() {
    return {
      redirectUrl: `${this.configService.getOrThrow('apiUrl')}api/auth/saml/login`,
    };
  }

  async completeAuthentication(req: Request) {
    const { user } = req as any;

    return {
      token: this.jwtService.sign(user),
      refreshToken: 'compat-notused',
    };
  }

  async revokeToken() {
    return {
      logoutUrl: `${this.configService.getOrThrow('websiteUrl')}`,
    };
  }
}
