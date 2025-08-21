/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { HttpModule } from '@nestjs/axios';
import { Global, MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { ContextModule } from '../context';
import { AuthenticationController } from './auth.controller';
import { JwtOptionsProviderService } from './jwt-options-provider.service';
import { SamlController } from './saml.controller';
import { SamlStrategy } from './saml.strategy';
import { SetupAuthContextMiddleware } from './setup-auth-context.middleware';
import { TokenService } from './token.service';

@Global()
@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 0,
      validateStatus: (status) => status < 400,
    }),
    ContextModule,
    PassportModule,
    JwtModule.registerAsync({ useClass: JwtOptionsProviderService }),
  ],
  providers: [SamlStrategy, TokenService],
  controllers: [AuthenticationController, SamlController],
})
export class AuthRootModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(SetupAuthContextMiddleware).forRoutes({
      path: '*',
      method: RequestMethod.ALL,
    });
  }
}
