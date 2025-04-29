/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from '@node-saml/passport-saml';

import { ApiConfig } from '../../config/api-config';
import { User } from '../../models/user';

@Injectable()
export class SamlStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService<ApiConfig>) {
    super({
      entryPoint: configService.getOrThrow('samlEntryPoint'),
      issuer: 'ee-outposts-prototype',
      callbackUrl: `${configService.getOrThrow('apiUrl')}api/auth/saml/ac`,
      idpCert: configService.getOrThrow('samlCert'),
      logoutUrl: configService.getOrThrow('samlLogoutUrl'),
      wantAssertionsSigned: true,
    });
  }

  async validate(profile: Profile) {
    try {
      // Have to create a plain object here otherwise the JWT service won't sign it!
      const user: User = {
        uid: profile.nameID,
        username: profile.nameID,
        email: profile.email!,
        enabled: true,
        firstName: profile.given_name as string,
        lastName: profile.family_name as string,
        userRoles: [profile.role as string],
      };

      return user;
    } catch (e) {
      throw new ForbiddenException('invalid user attributes');
    }
  }
}
