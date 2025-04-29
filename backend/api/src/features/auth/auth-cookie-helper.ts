/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { Request, Response } from 'express';
import { CookieSameSite } from '../../config/api-handler-config';

const TOKEN_COOKIE = 'token';
const REFRESH_TOKEN_COOKIE = 'refreshToken';
const REFRESH_TOKEN_HEADER = 'refresh-token';

export class TokenReader {
  /**
   * Reads token from "token" Cookie or "authorization" header
   * Cookie "token" - XXXXXXX
   * header "authorization" - Bearer XXXXXXX
   * authorization header only support Bearer tokens.
   * @ref https://datatracker.ietf.org/doc/html/rfc6750#section-2.1
   * @param req
   * @returns
   */
  readToken(req: Request): string | undefined {
    return req.cookies[TOKEN_COOKIE] || req.headers.authorization?.slice(7);
  }

  /**
   * Reads refreshToken from "refreshToken" Cookie or "refresh-token" header
   * @param req
   * @returns
   */
  readRefreshToken(req: Request): string | undefined {
    return req.cookies[REFRESH_TOKEN_COOKIE] || req.headers[REFRESH_TOKEN_HEADER];
  }
}
export class CookieTokenWriter {
  /**
   * Restrict Cookies to Strict by default, which allows cookie sharing only between same domain
   * @ref https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-cookie-same-site-00#section-4.1.1
   */
  constructor(
    private readonly stage: string,
    private readonly sameSite: CookieSameSite = CookieSameSite.STRICT,
  ) {}

  writeToken(res: Response, token: string): void {
    res.cookie(TOKEN_COOKIE, token, {
      httpOnly: true,
      secure: true,
      path: `/${this.stage}/api`, // The cookie will be posted along with all api requests
      sameSite: this.sameSite,
    });
  }

  clearToken(res: Response): void {
    res.clearCookie(TOKEN_COOKIE, {
      httpOnly: true,
      secure: true,
      path: `/${this.stage}/api`,
    });
  }

  writeRefreshToken(res: Response, token: string): void {
    res.cookie(REFRESH_TOKEN_COOKIE, token, {
      httpOnly: true,
      secure: true,
      path: `/${this.stage}/api/auth`, // The cookie will only be posted to the AuthenticationController
      sameSite: this.sameSite,
    });
  }

  clearRefreshToken(res: Response): void {
    res.clearCookie(REFRESH_TOKEN_COOKIE, {
      httpOnly: true,
      secure: true,
      path: `/${this.stage}/api/auth`,
    });
  }
}
