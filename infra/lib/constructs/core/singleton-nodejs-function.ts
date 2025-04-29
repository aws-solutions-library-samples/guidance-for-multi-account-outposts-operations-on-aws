/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Stack } from 'aws-cdk-lib';
import { NodejsFunction, NodejsFunctionProps } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct, IConstruct } from 'constructs';

export interface SingletonNodeJsFunctionProps extends NodejsFunctionProps {
  /**
   * A unique identifier to identify this provider
   *
   * The identifier should be unique across all custom resource providers.
   * We recommend generating a UUID per provider.
   */
  readonly uuid: string;

  /**
   * A descriptive name for the purpose of this Function.
   *
   * If the Function does not have a physical name, this string will be
   * reflected its generated name. The combination of lambdaPurpose
   * and uuid must be unique.
   *
   * @default SingletonFunction
   */
  readonly lambdaPurpose?: string;
}

export class SingletonNodeJsFunction extends Construct {
  function: NodejsFunction;

  constructor(scope: IConstruct, id: string, props: SingletonNodeJsFunctionProps) {
    super(scope, id);

    this.function = this.ensureFunction(props);
  }

  private ensureFunction(props: SingletonNodeJsFunctionProps) {
    const constructName = (props.lambdaPurpose || 'SingletonFunction') + slugify(props.uuid);
    const existing = Stack.of(this).node.tryFindChild(constructName);
    if (existing) {
      return existing as NodejsFunction;
    }

    const func = new NodejsFunction(Stack.of(this), constructName, props);

    return func;
  }
}

function slugify(x: string): string {
  return x.replace(/[^a-zA-Z0-9]/g, '');
}
