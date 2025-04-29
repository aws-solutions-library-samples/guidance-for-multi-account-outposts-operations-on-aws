/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

import { Boom } from '../../utils/boom';
import {
  AuthorizationEntity,
  AuthorizationRequest as AuthorizationRequestWithPrincipal,
  AuthorizationUid,
} from '../auth/authorization-request';
import { AuthorizationProvider } from './authorization.provider';
import { Principal } from './principal';

export interface UserAuthorizationRequest extends Omit<AuthorizationRequestWithPrincipal, 'principal'> {
  principal?: Principal;
}

@Injectable()
export class UserAuthzService {
  constructor(@Inject(AuthorizationProvider) private readonly authorizer: AuthorizationProvider) {}

  can(request: UserAuthorizationRequest): Promise<boolean> {
    return this.authorizer.can(this.toRequestWithPrincipal(request));
  }

  async canOrThrow(request: UserAuthorizationRequest): Promise<void> {
    const authzResult = await this.authorizer.can(this.toRequestWithPrincipal(request));
    if (!authzResult) {
      throw new ForbiddenException(Boom.msg('Forbidden').withPayload(request));
    }
  }

  private toRequestWithPrincipal(request: UserAuthorizationRequest): AuthorizationRequestWithPrincipal {
    const requestPrincipal = this.toRequestPrincipal(request.principal);
    return {
      ...request,
      principal: requestPrincipal.principal,
      entities: [...(request.entities ?? []), ...requestPrincipal.entities],
    };
  }

  private toRequestPrincipal(principal?: Principal): {
    principal: AuthorizationUid;
    entities: AuthorizationEntity[];
  } {
    if (!principal) {
      return {
        principal: { type: 'User', id: 'unauthenticated' },
        entities: [],
      };
    }
    return {
      principal: { type: 'User', id: principal.uid },
      entities: [
        {
          uid: { type: 'User', id: principal.uid },
          parents: principal.userRoles.map((role) => ({ type: 'Role', id: role }) as AuthorizationUid),
        },
      ],
    };
  }
}
