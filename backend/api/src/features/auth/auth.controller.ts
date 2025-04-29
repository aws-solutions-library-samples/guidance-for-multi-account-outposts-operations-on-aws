/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Controller, Get, Post, Request, Response, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type * as express from 'express';

import { ApiHandlerConfig } from '../../config/api-handler-config';
import { Boom } from '../../utils/boom';
import { ContextService } from '../context';
import { CookieTokenWriter, TokenReader } from './auth-cookie-helper';
import { Public } from './public.decorator';
import { TokenService } from './token.service';

@Public()
@Controller('/auth')
export class AuthenticationController {
  private tokenReader = new TokenReader();
  private tokenWriter: CookieTokenWriter;
  private tokensInResponseBody: boolean;

  constructor(
    private readonly tokenService: TokenService,
    configService: ConfigService<ApiHandlerConfig>,
    private readonly contextService: ContextService,
  ) {
    this.tokenWriter = new CookieTokenWriter(
      configService.getOrThrow('stage'),
      configService.getOrThrow('cookieSameSite'),
    );
    this.tokensInResponseBody = configService.getOrThrow('tokensInResponseBody');
  }

  @Get('status')
  getStatus() {
    if (!this.contextService.context?.authenticated) {
      throw new UnauthorizedException(Boom.safeMsg('Not authenticated'));
    }
    return { isAuthenticated: true };
  }

  @Post('authorize')
  async authorize() {
    return this.tokenService.startAuthentication();
  }

  @Post('token')
  async vendTokens(@Request() req: express.Request, @Response({ passthrough: true }) response: express.Response) {
    const tokens = await this.tokenService.completeAuthentication(req);

    if (this.tokensInResponseBody) {
      // Return token and refreshToken in JSON response, if Backend and Frontend are deployed in different domains
      return {
        isAuthenticated: true,
        data: {
          token: tokens.token,
          refreshToken: tokens.refreshToken,
        },
      };
    }

    this.tokenWriter.writeToken(response, tokens.token);
    if (tokens.refreshToken) {
      this.tokenWriter.writeRefreshToken(response, tokens.refreshToken);
    }
    return {
      isAuthenticated: true,
    };
  }

  @Post('refresh')
  async refreshTokens(
    @Request() request: express.Request,
    @Response({ passthrough: true }) response: express.Response,
  ) {
    // not supported, endpoint for UI compat only
  }

  @Post('logout')
  async logout(@Request() request: express.Request, @Response({ passthrough: true }) response: express.Response) {
    const token = this.tokenReader.readToken(request);
    const refreshToken = this.tokenReader.readRefreshToken(request);

    if (token && refreshToken) {
      this.tokenWriter.clearToken(response);
      this.tokenWriter.clearRefreshToken(response);
      return this.tokenService.revokeToken();
    }

    return {};
  }
}
