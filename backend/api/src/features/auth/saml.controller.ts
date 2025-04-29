/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Controller, Get, Post, Request, Response, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as express from 'express';

import { ApiConfig } from '../../config/api-config';
import { CookieTokenWriter } from './auth-cookie-helper';
import { Public } from './public.decorator';
import { SamlAuthGuard } from './saml.auth-guard';
import { SamlStrategy } from './saml.strategy';
import { TokenService } from './token.service';

@Controller('/auth/saml')
export class SamlController {
  private readonly tokenWriter: CookieTokenWriter;
  private readonly websiteUrl: string;

  constructor(
    private readonly samlStrategy: SamlStrategy,
    private readonly tokenService: TokenService,
    configService: ConfigService<ApiConfig>,
  ) {
    const stage = configService.getOrThrow('stage');
    this.tokenWriter = new CookieTokenWriter(stage);
    this.websiteUrl = configService.getOrThrow('websiteUrl');
  }

  @Public()
  @Get('metadata')
  async getSpMetadata(@Response() res: express.Response) {
    const ret = this.samlStrategy.generateServiceProviderMetadata(null, null);
    res.type('application/xml');
    res.send(ret);
  }

  @Public()
  @Get('login')
  @UseGuards(SamlAuthGuard)
  async samlLogin() {
    // this route is handled by passport-saml
  }

  @Public()
  @Post('ac')
  @UseGuards(SamlAuthGuard)
  async samlAssertionConsumer(@Request() req: express.Request, @Response() res: express.Response) {
    if ((req as any).user) {
      const tokens = await this.tokenService.completeAuthentication(req);
      this.tokenWriter.writeToken(res, tokens.token);
    }
    res.redirect(this.websiteUrl);
  }
}
