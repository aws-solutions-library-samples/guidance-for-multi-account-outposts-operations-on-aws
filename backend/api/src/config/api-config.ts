/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Expose, Transform } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

import { ApiHandlerConfig, CookieSameSite, CsrfCookieSameSite } from './api-handler-config';

export class ApiConfig implements ApiHandlerConfig {
  @IsString()
  @Expose({ name: 'AWS_REGION' })
  awsRegion!: string;

  @IsString()
  @Expose({ name: 'APP_WEBSITE_URL' })
  websiteUrl!: string;

  @Expose({ name: 'APP_STAGE' })
  stage!: string;

  @IsString()
  @Expose({ name: 'APP_DB_PREFIX' })
  dbPrefix!: string;

  @IsString()
  @Expose({ name: 'APP_CORS_ALLOW_LIST' })
  corsAllowList!: string;

  @IsEnum(CookieSameSite)
  @Expose({ name: 'APP_COOKIE_SAME_SITE' })
  @IsOptional()
  cookieSameSite?: CookieSameSite = CookieSameSite.STRICT;

  @IsEnum(CsrfCookieSameSite)
  @Expose({ name: 'APP_CSRF_COOKIE_SAME_SITE' })
  @IsOptional()
  csrfCookieSameSite?: CookieSameSite = CookieSameSite.STRICT;

  @Expose({ name: 'APP_TOKENS_IN_RESPONSE_BODY' })
  @IsBoolean()
  @IsOptional()
  // Since all environment variables are serialized as string, using Transform to convert string to boolean
  @Transform(({ value }) => value === 'true')
  tokensInResponseBody = false;

  @Expose({ name: 'APP_INSTANCETYPES' })
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => JSON.parse(value)) // expected as stringified JSON array
  instanceTypes!: string[];

  @Expose({ name: 'APP_VOLUMETYPES' })
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => JSON.parse(value)) // expected as stringified JSON array
  volumeTypes!: string[];

  @Expose({ name: 'APP_TENANTS' })
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => JSON.parse(value)) // expected as stringified JSON array
  tenants!: string[];

  @Expose({ name: 'APP_NAMESPACE' })
  @IsString()
  namespace!: string;

  @Expose({ name: 'APP_OUTPOST_ID' })
  @IsString()
  outpostId!: string;

  @Expose({ name: 'APP_EVENTS_LAMBDA' })
  @IsString()
  eventsLambda!: string;

  @IsString()
  @Expose({ name: 'APP_API_URL' })
  apiUrl!: string;

  @IsString()
  @Expose({ name: 'APP_JWT_SECRET' })
  jwtSecret!: string;

  @IsString()
  @Expose({ name: 'APP_SAML_CERT' })
  samlCert!: string;

  @IsString()
  @Expose({ name: 'APP_SAML_ENTRY_POINT' })
  samlEntryPoint!: string;

  @IsString()
  @Expose({ name: 'APP_SAML_LOGOUT_URL' })
  samlLogoutUrl!: string;
}
