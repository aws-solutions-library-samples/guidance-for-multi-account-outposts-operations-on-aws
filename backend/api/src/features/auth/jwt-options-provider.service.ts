/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions, JwtOptionsFactory } from '@nestjs/jwt';

import { ApiConfig } from '../../config/api-config';

@Injectable()
export class JwtOptionsProviderService implements JwtOptionsFactory {
  private secretsManager: SecretsManagerClient;

  constructor(
    private readonly configService: ConfigService<ApiConfig>,
    @Optional()
    @Inject('AWS_SSM_CLIENT')
    secretsManager: SecretsManagerClient,
  ) {
    this.secretsManager = secretsManager ?? new SecretsManagerClient({});
  }

  async createJwtOptions(): Promise<JwtModuleOptions> {
    const secret = await this.secretsManager.send(
      new GetSecretValueCommand({
        SecretId: this.configService.getOrThrow('jwtSecret'),
      }),
    );
    return {
      secret: secret.SecretString,
      signOptions: {
        expiresIn: '12h',
      },
    };
  }
}
