/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { defaultProvider } from '@aws-sdk/credential-provider-node';
import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import supertest, { type SuperAgentTest } from 'supertest';

import { generators } from '../../helpers/generators';
import { jwtTamper } from '../../helpers/jwt';
import { ConfigValue, ResolvedConfig } from '../../models/config';
import { RbacSessionFactory } from '../../models/rbac-session-factory';
import { resolveConfig } from '../../utils/resolve-config';

export interface SamlSessionFactoryProps {
  awsRegion: string;
  awsProfile: string;
  namespace: string;
  apiEndpoint: ConfigValue;
  apiHttpEndpoint: ConfigValue;
}

const CsrfHeaderName = 'X-CSRF-Token';

export class SamlSessionFactory implements RbacSessionFactory {
  private secret?: string;

  static async create(props: SamlSessionFactoryProps): Promise<SamlSessionFactory> {
    const resolvedConfig = await resolveConfig(props);
    return new SamlSessionFactory(resolvedConfig);
  }

  private constructor(private readonly props: ResolvedConfig<SamlSessionFactoryProps>) {}

  async admin(): Promise<SuperAgentTest> {
    const token = await this.getToken();
    return this.buildSession({ token });
  }

  unauthenticated(): Promise<SuperAgentTest> {
    return this.buildSession({});
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  user(props: { roles: string[] }): Promise<SuperAgentTest> {
    // all users are admin
    return this.admin();
  }

  async tampered(): Promise<SuperAgentTest[]> {
    return [...(await this.tamperedToken()), ...(await this.tamperedCsrf())];
  }

  async tamperedToken(): Promise<SuperAgentTest[]> {
    const token = await this.getToken();

    const tamperedTokenNonExistingUser = jwtTamper(token, {
      bodyUpdates: { sub: generators.string() },
    });

    return [await this.buildSession({ token: tamperedTokenNonExistingUser })];
  }

  async tamperedCsrf(): Promise<SuperAgentTest[]> {
    const token = await this.getToken();

    return [
      await this.buildSession({
        token,
        csrfToken: 'suppress',
      }),
      await this.buildSession({ token, csrfToken: randomUUID() }),
    ];
  }

  async httpEndpoint(): Promise<SuperAgentTest> {
    return supertest.agent(this.props.apiHttpEndpoint);
  }

  async cleanup(): Promise<void> {}

  private async buildSession(props: { token?: string; csrfToken?: string | 'suppress' }) {
    const cookies: Record<string, string> = {};
    let csrfHeader: string | undefined;
    if (props.token) {
      cookies.token = props.token;
      if (!props.csrfToken || props.csrfToken !== 'suppress') {
        const csrfResponse = await supertest
          .agent(this.props.apiEndpoint)
          .get('/api/csrf')
          .set('Cookie', `token=${props.token}`);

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

    for (const [key, value] of Object.entries(cookies)) {
      agent.jar.setCookie(`${key}=${value}`);
    }

    if (csrfHeader) {
      return agent.use((req) => {
        req.set(CsrfHeaderName, csrfHeader!);
      }) as unknown as SuperAgentTest;
    }

    return agent;
  }

  private async getToken() {
    const secret = await this.getSecret();
    const username = 'integrationtestinguser@example.com';
    return jwt.sign(
      {
        uid: username,
        username,
        enabled: true,
        email: username,
        firstName: 'Integration',
        lastName: 'Tester',
        userRoles: ['admin'],
      },
      secret,
    );
  }

  private async getSecret() {
    if (!this.secret) {
      const secretsManager = new SecretsManagerClient({
        region: this.props.awsRegion,
        credentials: defaultProvider({ profile: this.props.awsProfile }),
      });
      const jwtSecretApiResponse = await secretsManager.send(
        new GetSecretValueCommand({
          SecretId: `/${this.props.namespace}/api-jwt-secret`,
        }),
      );
      this.secret = jwtSecretApiResponse.SecretString!;
    }

    return this.secret;
  }
}
