/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export enum CookieSameSite {
  STRICT = 'strict',
  LAX = 'lax',
}

export enum CsrfCookieSameSite {
  STRICT = 'strict',
  LAX = 'lax',
  // sameSite = none is not secure. API uses this for only CSRF Cookies since it has validation with secret in cookie and token in response body
  NONE = 'none',
}

/**
 * API Handler config
 * At least one property must contain a class-validator decorator such as IsString, otherwise class-validator
 * validation of instances using forbidUnknownValues: true (required to mitigate SQL injection / XSS vulnerability) will fail
 * @see {@link https://github.com/advisories/GHSA-fj58-h2fr-3pp2|GitHub} */
export interface ApiHandlerConfig {
  dbPrefix: string;
  corsAllowList: string;
  stage: string;
  cookieSameSite?: CookieSameSite;
  csrfCookieSameSite?: CookieSameSite;
  tokensInResponseBody: boolean;
}
