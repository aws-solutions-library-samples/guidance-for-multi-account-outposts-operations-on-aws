/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

import { Principal } from '../auth/principal';
import { RequestContext } from '../auth/request-context';

@Injectable()
export class ContextService {
  constructor(private readonly als: AsyncLocalStorage<RequestContext>) {}

  run(context: RequestContext, fn: () => void): void {
    this.als.run(context, fn);
  }

  get context(): RequestContext | undefined {
    return this.als.getStore();
  }

  get currentPrincipal(): Principal | undefined {
    return this.context?.principal;
  }

  get currentPrincipalId(): string | undefined {
    return this.context?.principal?.uid;
  }
}
