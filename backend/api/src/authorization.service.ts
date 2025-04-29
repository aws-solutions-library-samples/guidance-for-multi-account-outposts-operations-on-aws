/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Injectable, Logger } from '@nestjs/common';

import { AuthorizationRequest } from './features/auth/authorization-request';
import { AuthorizationProvider } from './features/auth/authorization.provider';
import { Id } from './features/auth/id';
import { UserRole } from './models/user-role';

@Injectable()
export class AuthorizationService implements AuthorizationProvider {
  private readonly log = new Logger(AuthorizationService.name);

  async can(request: AuthorizationRequest): Promise<boolean> {
    const result = this.customAuthorizer(request);
    if (result) {
      this.logAllow(request);
    } else {
      this.logDeny(request);
    }
    return result;
  }

  private customAuthorizer(request: AuthorizationRequest): boolean {
    const roles = this.getPrincipalRoles(request);

    if (roles.includes(UserRole.admin.id)) {
      return true; // Admin can do anything
    }

    return false;
  }

  private logAllow(request: AuthorizationRequest) {
    this.log.debug('AUTHZ ALLOW', request);
  }

  private logDeny(request: AuthorizationRequest) {
    this.log.debug('AUTHZ DENY', request);
  }

  private getPrincipalRoles(request: AuthorizationRequest): string[] {
    const principalEntity = request.entities?.find((entity) => Id.where(entity.uid).eq(request.principal));
    if (!principalEntity) {
      return [];
    }
    return principalEntity.parents?.filter((parent) => parent.type === 'Role').map((parent) => parent.id) ?? [];
  }
}
