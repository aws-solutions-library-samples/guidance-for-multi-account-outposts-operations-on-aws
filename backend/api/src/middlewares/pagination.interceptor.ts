/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from '@nestjs/common';
import { type Request } from 'express';
import { type Observable, forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import type { ListResult } from '../models/list-result';
import { PaginationQueryParams } from '../models/pagination-query-params';
import type { Pagination, Paginator } from '../models/paginator';
import { decodeBase64, encodeBase64 } from '../utils/base64-url';
import { defaultValidationPipe } from '../utils/default-validation-pipe';

interface ExternalNextToken {
  t: unknown;
}

/**
 * Performs pagination on a listing result.
 *
 * The interceptor expects that the controller returns a callback of type `Paginator<T>`
 *
 * Query parameters `limit` and `nextToken` will be passed to the paginator callback if present.
 */
@Injectable()
export class PaginationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler<Paginator>): Observable<ListResult> {
    const request = context.switchToHttp().getRequest<Request>();

    // run nextToken unpack and controller logic in parallel for best performance
    return forkJoin([this.getPaginationInfo(request), next.handle()]).pipe(
      switchMap(([paginationInfo, paginator]) => paginator(paginationInfo)),
      switchMap((result) => this.packListResult(result)),
    );
  }

  private async getPaginationInfo(request: Request): Promise<Pagination<never>> {
    // extract (and remove) pagination arguments from request query.
    const { maxItems, nextToken } = request.query;
    delete request.query.maxItems;
    delete request.query.nextToken;
    const pagination = await defaultValidationPipe.transform(
      { maxItems, nextToken },
      {
        type: 'query',
        metatype: PaginationQueryParams,
      },
    );

    if (!pagination.nextToken) {
      return pagination as Pagination<never>;
    }
    const rawToken: ExternalNextToken = this.unpackNextToken(pagination.nextToken);

    // TODO: decrypt and check expiry

    return {
      ...pagination,
      nextToken: rawToken.t,
    };
  }

  private async packListResult(result: ListResult): Promise<ListResult> {
    const { nextToken, ...netResult } = result;
    if (!nextToken) {
      return netResult;
    }

    // TODO: Encrypt and expiry

    return {
      ...netResult,
      nextToken: this.packNextToken({ t: nextToken }),
    };
  }

  private unpackNextToken(token: string): ExternalNextToken {
    return JSON.parse(decodeBase64(token));
  }

  private packNextToken(token: ExternalNextToken): string {
    return encodeBase64(JSON.stringify(token));
  }
}
