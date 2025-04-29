/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { CanActivate, ExecutionContext, INestApplication, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import { AUTHZ_ACTION_TOKEN } from './action.decorator';
import { AuthorizationUid } from './authorization-request';
import { Id } from './id';
import { Principal } from './principal';
import { AUTHZ_PUBLIC_TOKEN } from './public.decorator';
import { RequestContext } from './request-context';
import { AUTHZ_RESOURCE_TOKEN } from './resource.decorator';
import { UserAuthzService } from './user-authz.service';

export class AuthZGuard implements CanActivate {
  private constructor(
    private readonly reflector: Reflector,
    private readonly authzService: UserAuthzService,
  ) {}

  static install(app: INestApplication) {
    return app.useGlobalGuards(new AuthZGuard(app.get(Reflector), app.get(UserAuthzService)));
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.isPublic(context)) {
      return true;
    }

    const { params, query } = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse();
    const ctx: RequestContext = response.locals?.requestContext;

    const action = this.action(context);

    if (!action) {
      return false; // no action defined means access is forbidden
    }

    const resource = this.resource(context, params, query, ctx.principal);

    const hasAccess = await this.authzService.can({ action, resource, principal: ctx.principal });

    if (!hasAccess && (!ctx.principal || !response.locals?.token)) {
      // Throw 401, if user is not logged in to match with ApiGateway response.
      throw new UnauthorizedException();
    }

    return hasAccess;
  }

  private isPublic(context: ExecutionContext): boolean {
    const publicMarker = this.reflector.getAllAndOverride<string>(AUTHZ_PUBLIC_TOKEN, [
      context.getHandler(),
      context.getClass(),
    ]);

    return publicMarker === 'public';
  }

  private action(context: ExecutionContext): AuthorizationUid | undefined {
    return this.reflector.get<AuthorizationUid>(AUTHZ_ACTION_TOKEN, context.getHandler());
  }

  private resource(
    context: ExecutionContext,
    params: Record<string, string>,
    query: Record<string, unknown>,
    principal?: Principal,
  ): AuthorizationUid {
    const resourceTok = this.reflector.getAllAndOverride<AuthorizationUid>(AUTHZ_RESOURCE_TOKEN, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!resourceTok) {
      return { type: '*', id: Id.any };
    }

    return {
      type: resourceTok.type,
      id: this.resolveId(resourceTok.id, params, query, principal),
    };
  }

  private resolveId(
    id: string,
    params: Record<string, string>,
    query: Record<string, unknown>,
    principal?: Principal,
  ): string {
    if (!id) {
      return Id.any;
    }
    if (id.startsWith(':')) {
      const key = id.replace(':', '');
      return params[key] ?? Id.any;
    }
    if (id.startsWith('?')) {
      const key = id.replace('?', '');
      return (query[key] as string) ?? Id.any;
    }
    if (id === Id.currentUser) {
      return principal?.uid ?? 'unauthenticated';
    }
    return id;
  }
}
