/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { UserNotFoundException } from '@aws-sdk/client-cognito-identity-provider';
import { ParameterNotFound } from '@aws-sdk/client-ssm';
import HttpStatus from 'http-status';
import supertest, { type SuperAgentTest } from 'supertest';
import { v4 as uuid } from 'uuid';

import { generators } from '../../helpers/generators';
import { jwtTamper } from '../../helpers/jwt';
import { ConfigValue, ResolvedConfig } from '../../models/config';
import { RbacSessionFactory } from '../../models/rbac-session-factory';
import { resolveConfig } from '../../utils/resolve-config';
import { getParameter, putParameter } from '../../utils/ssm-utils';
import { CognitoUserPools } from './cognito-user-pools';

export enum SendTokenType {
  Cookie,
  Authorization,
}

export const USER_AGENT_HEADER = 'EE-Sith-IntegrationTest';

export interface CognitoSessionFactoryProps {
  /**
   * AWS Region
   */
  awsRegion: string;

  /**
   * AWS Profile that is used to authenticate
   */
  awsProfile: string;

  /**
   * An arbitrary namespace. Used for the SSM parameter that stores the admin password.
   */
  namespace: string;

  /**
   * The ID of the Cognito UserPool
   */
  userPoolId: ConfigValue;

  /**
   * The ID of the Cognito Application Client
   */
  appClientId: ConfigValue;

  /**
   * Email to use for the admin user. Can be fake.
   */
  apiIntegrationTestAdminEmail: string;

  /**
   * The URL of the API
   */
  apiEndpoint: ConfigValue;

  /**
   * The sendTokenVia to define how accessToken and refreshToken are sent to API
   * Cookie: Sent via cookies
   * Authorization: Sent via Authorization header
   */
  sendTokenThrough?: SendTokenType;
}

type UserCache = Record<string, { username: string; password: string }>;
const CsrfHeaderName = 'X-CSRF-Token';

/**
 * A session factory for Cognito-based RBAC AuthN/AuthZ.
 */
export class CognitoSessionFactory implements RbacSessionFactory {
  private readonly cognito: CognitoUserPools;
  private adminToken!: string;
  private userCache: UserCache = {};
  private sendTokenThrough = SendTokenType.Cookie;

  /**
   * Creates a CognitoSessionFactory from the given config.
   *
   * @param props The Cognito properties
   */
  static async create(props: CognitoSessionFactoryProps): Promise<RbacSessionFactory> {
    const resolvedConfig = await resolveConfig(props);
    return new CognitoSessionFactory(resolvedConfig);
  }

  protected constructor(protected readonly props: ResolvedConfig<CognitoSessionFactoryProps>) {
    this.cognito = new CognitoUserPools({
      awsProfile: props.awsProfile,
      awsRegion: props.awsRegion,
      userPoolId: props.userPoolId,
      appClientId: props.appClientId,
    });
    this.sendTokenThrough = (props.sendTokenThrough ?? SendTokenType.Cookie) as SendTokenType;
  }

  /**
   * Returns an array of sessions that have a manipulates JWT.
   */
  async tamperedToken(): Promise<SuperAgentTest[]> {
    await this.ensureAdminUser();

    const tamperedTokenNonExistingUser = jwtTamper(this.adminToken, {
      bodyUpdates: { sub: generators.string() },
    });

    const tamperedTokenExistingUser = jwtTamper(this.adminToken, {
      bodyUpdates: { sub: this.props.apiIntegrationTestAdminEmail },
    });
    return [
      await this.buildSession({ token: tamperedTokenNonExistingUser }),
      await this.buildSession({ token: tamperedTokenExistingUser }),
    ];
  }

  /**
   * Returns an array of sessions that have invalid or missing CSRF tokens
   */
  async tamperedCsrf(): Promise<SuperAgentTest[]> {
    await this.ensureAdminUser();

    return [
      await this.buildSession({
        token: this.adminToken,
        csrfToken: 'suppress',
      }),
      await this.buildSession({ token: this.adminToken, csrfToken: uuid() }),
    ];
  }

  /**
   * Returns an array of sessions that have been tampered with
   */
  async tampered(): Promise<SuperAgentTest[]> {
    return [...(await this.tamperedToken()), ...(await this.tamperedCsrf())];
  }

  /**
   * Returns the default admin session
   */
  async admin(): Promise<SuperAgentTest> {
    await this.ensureAdminUser();
    return this.buildSession({ token: this.adminToken });
  }

  /**
   * Returns an unauthenticated (=public) session
   */
  // eslint-disable-next-line require-await
  async unauthenticated(): Promise<SuperAgentTest> {
    return this.buildSession({});
  }

  /**
   * Returns a session for a user with the given roles.
   *
   * The user will be created if necessary and automatically deleted after the test run.
   */
  async user(props: { roles: string[] }): Promise<SuperAgentTest> {
    const request = await this.admin();
    const cacheId = JSON.stringify(props.roles);

    if (!this.userCache[cacheId]) {
      const username = generators.username();
      const password = generators.password();

      this.userCache[cacheId] = {
        username,
        password,
      };

      await request
        .post('/api/users')
        .send({
          username,
          email: username,
          temporaryPassword: password,
          firstName: generators.firstName(),
          lastName: generators.lastName(),
          enabled: true,
          userRoles: props.roles,
        })
        .expect(HttpStatus.CREATED);
    }

    const token = await this.cognito.authenticate({
      username: this.userCache[cacheId].username,
      password: this.userCache[cacheId].password,
    });

    return this.buildSession({ token });
  }

  /**
   * Returns an active session for a user only active in Cognito.
   * No user metadata in DynamoDB since it's not created via solution API.
   *
   * The user will be automatically deleted after the test run.
   */
  async plainCognitoUser(props: {
    cognitoAttributes?: Record<string, string>;
    roles?: string[];
  }): Promise<SuperAgentTest> {
    const cacheId = JSON.stringify(props);

    if (!this.userCache[cacheId]) {
      const username = generators.username();

      const plainUser = {
        username,
        email: username,
        userRoles: props.roles ? props.roles : ['guest'],
        firstName: 'API Integration',
        lastName: 'Test Admin',
        ...props.cognitoAttributes,
      };
      const createUserResult = await this.cognito.createUser({
        user: plainUser,
      });
      const password = createUserResult.password;

      this.userCache[cacheId] = {
        username,
        password,
      };
    }

    const token = await this.cognito.authenticate({
      username: this.userCache[cacheId].username,
      password: this.userCache[cacheId].password,
    });

    return this.buildSession({ token });
  }

  /**
   * Cleanup function called by `Fixture` to clean up any resources created by this SessionFactory
   */
  async cleanup(): Promise<void> {
    for (const { username } of Object.values(this.userCache)) {
      await this.cognito.deleteUser({ username });
    }
  }

  protected async buildSession(props: { token?: string; csrfToken?: string | 'suppress' }) {
    const cookies: Record<string, string> = {};
    let csrfHeader: string | undefined;
    const tokenHeaderValue =
      this.sendTokenThrough === SendTokenType.Cookie ? `token=${props.token}` : `Bearer ${props.token}`;
    if (props.token) {
      if (this.sendTokenThrough === SendTokenType.Cookie) cookies.token = props.token;
      if (!props.csrfToken || props.csrfToken !== 'suppress') {
        const csrfResponse = await supertest
          .agent(this.props.apiEndpoint)
          .get('/api/csrf')
          .set('User-Agent', USER_AGENT_HEADER)
          .set(this.sendTokenThrough === SendTokenType.Cookie ? 'Cookie' : 'Authorization', tokenHeaderValue);

        const csrfCookie = csrfResponse.headers['set-cookie']?.[0]?.split(';')?.[0]?.split('=');

        if (csrfCookie) {
          cookies[csrfCookie[0]] = csrfCookie[1];
        }

        csrfHeader = csrfResponse.body.csrfToken;
      }
    }

    if (props.csrfToken && props.csrfToken !== 'suppress') {
      cookies._csrf = props.csrfToken;
    }

    const agent = supertest.agent(this.props.apiEndpoint);
    agent.set('User-Agent', USER_AGENT_HEADER);

    for (const [key, value] of Object.entries(cookies)) {
      agent.jar.setCookie(`${key}=${value}`);
    }
    if (this.sendTokenThrough === SendTokenType.Authorization && props.token) {
      agent.set('Authorization', tokenHeaderValue);
    }

    if (csrfHeader) {
      return agent.use((req) => {
        req.set(CsrfHeaderName, csrfHeader!);
      }) as unknown as SuperAgentTest;
    }

    return agent;
  }

  protected async ensureAdminUser() {
    if (this.adminToken) {
      return;
    }
    let password: string;
    const ssmParameterName = `/${this.props.namespace}/api-integration-tests/admin-password`;
    try {
      password = (
        await Promise.all([
          getParameter({
            awsRegion: this.props.awsRegion,
            awsProfile: this.props.awsProfile,
            name: ssmParameterName,
          }),
          this.cognito.getUser({
            username: this.props.apiIntegrationTestAdminEmail,
          }),
        ])
      )[0]!;
    } catch (error) {
      if (error instanceof ParameterNotFound || error instanceof UserNotFoundException) {
        const adminUser = {
          email: this.props.apiIntegrationTestAdminEmail,
          firstName: 'API Integration',
          lastName: 'Test Admin',
          userRoles: ['admin'],
        };
        const createUserResult = await this.cognito.createUser({
          user: adminUser,
        });

        // Store the new admin's password in Parameter Store
        password = createUserResult.password;
        await putParameter({
          awsRegion: this.props.awsRegion,
          awsProfile: this.props.awsProfile,
          name: `/${this.props.namespace}/api-integration-tests/admin-password`,
          value: password,
          overwrite: true,
        });
      } else {
        throw error;
      }
    }
    const adminToken = await this.cognito.authenticate({
      username: this.props.apiIntegrationTestAdminEmail,
      password,
    });
    this.adminToken = adminToken;
  }
}
