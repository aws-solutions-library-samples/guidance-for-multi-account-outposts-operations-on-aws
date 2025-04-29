/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { DynamicModule, Logger, Module, Provider, Type } from '@nestjs/common';

import { AuthRootModule } from './auth-root.module';
import { AuthorizationProvider } from './authorization.provider';
import { LocalRequestAuthenticator } from './local-request-authenticator.service';
import { RequestAuthenticator } from './request-authenticator.service';
import { UserAuthzService } from './user-authz.service';

@Module({
  providers: [UserAuthzService],
  exports: [UserAuthzService],
})
// biome-ignore lint/complexity/noStaticOnlyClass:
export class AuthModule {
  static forRoot(props: { authorizationProvider: Type<AuthorizationProvider> }): DynamicModule {
    const logger = new Logger(AuthModule.name);
    const providers: Provider[] = [{ provide: AuthorizationProvider, useClass: props.authorizationProvider }];

    if (process.env.APP_RUN_MODE === 'local') {
      providers.push({ provide: RequestAuthenticator, useClass: LocalRequestAuthenticator });
      logger.warn(
        'Using local request authenticator. This is for local development only, this message should never be seen in a deployed lambda!',
      );
    } else {
      providers.push(RequestAuthenticator);
    }

    return {
      module: AuthRootModule,
      providers,
      exports: providers,
    };
  }
}
