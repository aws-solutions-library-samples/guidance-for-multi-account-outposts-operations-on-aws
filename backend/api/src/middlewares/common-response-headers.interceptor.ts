/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';

import { Response as ExpressResponse } from 'express';

/**
 * Adds common http response headers
 */
@Injectable()
export class CommonResponseHeadersInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const resp: ExpressResponse = context.switchToHttp().getResponse<ExpressResponse>();
    resp.set({
      // This is for API security only, UI settings like CSP are controlled elsewhere
      'strict-transport-security': 'max-age=63072000; includeSubdomains',
      'content-security-policy': `default-src 'none'; frame-ancestors 'none'`,
      'x-content-type-options': 'nosniff',
      'cache-control': 'no-cache, no-store',
    });
    return next.handle();
  }
}
