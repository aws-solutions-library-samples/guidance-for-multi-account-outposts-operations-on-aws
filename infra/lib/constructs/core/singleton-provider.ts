/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Stack } from 'aws-cdk-lib';
import { Provider, ProviderProps } from 'aws-cdk-lib/custom-resources';
import { NagSuppressions } from 'cdk-nag';
import { Construct, IConstruct } from 'constructs';

export interface SingletonProviderProps extends ProviderProps {
  /**
   * A unique identifier to identify this provider
   *
   * The identifier should be unique across all custom resource providers.
   * We recommend generating a UUID per provider.
   */
  readonly uuid: string;

  /**
   * A descriptive name for the purpose of this Provider.
   *
   * If the Provider does not have a physical name, this string will be
   * reflected its generated name. The combination of providerPurpose
   * and uuid must be unique.
   *
   * @default SingletonProvider
   */
  readonly providerPurpose?: string;
}

export class SingletonProvider extends Construct {
  private provider: Provider;

  constructor(scope: IConstruct, id: string, props: SingletonProviderProps) {
    super(scope, id);

    this.provider = this.ensureProvider(props);
  }

  get serviceToken() {
    return this.provider.serviceToken;
  }

  private ensureProvider(props: SingletonProviderProps): Provider {
    const constructName = (props.providerPurpose || 'SingletonProvider') + slugify(props.uuid);
    const existing = Stack.of(this).node.tryFindChild(constructName);
    if (existing) {
      return existing as Provider;
    }

    const provider = new Provider(Stack.of(this), constructName, props);

    NagSuppressions.addResourceSuppressions(
      provider,
      [
        {
          id: 'AwsSolutions-L1',
          reason: 'Internal CDK Lambda, has not been updated to the latest runtime yet.',
        },
        {
          id: 'AwsSolutions-IAM4',
          reason: 'Using Lambda Basic Execution Role',
          appliesTo: ['Policy::arn:<AWS::Partition>:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole'],
        },
        {
          id: 'AwsSolutions-IAM5',
          reason: 'Provider Framework Lambda invoke permission',
          appliesTo: [{ regex: /Resource::<(.*).Arn>:\*/.toString() }],
        },
      ],
      true,
    );

    return provider;
  }
}

function slugify(x: string): string {
  return x.replace(/[^a-zA-Z0-9]/g, '');
}
