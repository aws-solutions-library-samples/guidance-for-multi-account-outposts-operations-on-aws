/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable new-cap */
import { AssumeRoleCommand, STSClient } from '@aws-sdk/client-sts';

export type ClassConstructor<T> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  new (...args: any): T;
};

interface ClientFactoryProps {
  namespace: string;
  region: string;
}

interface Credentials {
  accessKeyId: string;
  secretAccessKey: string;
  expiration: Date;
  sessionToken: string;
}

const credentialExpirationSeconds = 1000;

export class ClientFactory {
  private readonly sts = new STSClient({});
  private cachedCredentials: Record<
    string,
    {
      credentials: Credentials;
      expireAt: number;
    }
  > = {};

  get namespace() {
    return this.props.namespace;
  }

  get partition() {
    return this._partition;
  }

  private _partition = 'aws';

  constructor(private readonly props: ClientFactoryProps) {
    // empty
  }

  setPartitionFromFunctionArn(invokedFunctionArn: string) {
    this._partition = invokedFunctionArn.split(':')[1];
  }

  forCurrentAccount<T>(cls: ClassConstructor<T>) {
    return new cls({});
  }

  async forTenantAccount<T>(cls: ClassConstructor<T>, account: string, roleName: string) {
    return new cls({
      region: this.props.region,
      credentials: await this.getCredentials(account, roleName),
    });
  }

  private async getCredentials(account: string, roleName: string): Promise<Credentials> {
    return this.tryGetCachedCredentials(account) ?? this.callStsForCredentials(account, roleName);
  }

  private tryGetCachedCredentials(account: string) {
    const now = Date.now();
    if (this.cachedCredentials[account]?.expireAt > now) {
      // if expireAt is undefined, the clause will be false
      return this.cachedCredentials[account].credentials;
    }
    return undefined;
  }

  private async callStsForCredentials(account: string, roleName: string): Promise<Credentials> {
    const RoleArn = `arn:${this._partition}:iam::${account}:role/${roleName}`;

    const assumeResult = await this.sts.send(
      new AssumeRoleCommand({
        RoleArn,
        RoleSessionName: 'customerAccountAccess',
        DurationSeconds: credentialExpirationSeconds,
      }),
    );

    const credentials = {
      accessKeyId: assumeResult.Credentials!.AccessKeyId!,
      secretAccessKey: assumeResult.Credentials!.SecretAccessKey!,
      expiration: assumeResult.Credentials!.Expiration!,
      sessionToken: assumeResult.Credentials!.SessionToken!,
    };

    const expireAt = Date.now() + credentialExpirationSeconds * 1000;

    this.cachedCredentials[account] = {
      credentials,
      expireAt,
    };

    return credentials;
  }
}
