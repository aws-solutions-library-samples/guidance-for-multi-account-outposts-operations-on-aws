/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Stack } from 'aws-cdk-lib';
import { Function } from 'aws-cdk-lib/aws-lambda';
import {
  AwsCustomResource,
  AwsCustomResourcePolicy,
  AwsSdkCall,
  PhysicalResourceId,
} from 'aws-cdk-lib/custom-resources';
import { NagSuppressions } from 'cdk-nag';
import { Construct } from 'constructs';

interface SSMParameterReaderProps {
  /**
   * Name of the SSM Parameter
   */
  parameterName: string;

  /**
   * Region where the SSM Parameter lives
   */
  region: string;

  /**
   * List of resource ARNs that this custom resource will be allowed access to
   */
  resources: string[];

  /**
   * Unique resource ID of this custom resource
   *
   * Note: If left blank, the resource will update on every deployment which may take more time.
   * Only leave this blank if the parameter updates frequently.
   */
  resourceId?: string;
}

/**
 * A custom resource that reads a parameter from SSM
 */
export class SSMParameterReader extends AwsCustomResource {
  constructor(scope: Construct, id: string, props: SSMParameterReaderProps) {
    const { parameterName, region } = props;

    const ssmAwsSdkCall: AwsSdkCall = {
      service: 'SSM',
      action: 'getParameter',
      parameters: {
        Name: parameterName,
      },
      region,
      physicalResourceId: getPhysicalResourceId(props.resourceId),
    };

    super(scope, id, {
      policy: AwsCustomResourcePolicy.fromSdkCalls({ resources: props.resources }),
      onUpdate: ssmAwsSdkCall,
    });
  }

  getParameterValue(): string {
    return this.getResponseField('Parameter.Value').toString();
  }

  suppressInfraWarnings() {
    const lambdaFunction = (this.node.findAll() as { lambdaFunction?: Function }[])
      .map((c) => c.lambdaFunction)
      .find((f) => !!f);

    const serviceRolePath = lambdaFunction?.role?.node?.path;

    if (!serviceRolePath) {
      return;
    }

    NagSuppressions.addResourceSuppressions(lambdaFunction, [
      {
        id: 'AwsSolutions-L1',
        reason: 'Internal CDK Lambda, has not been updated to the latest runtime yet.',
      },
    ]);

    NagSuppressions.addResourceSuppressionsByPath(Stack.of(this), serviceRolePath, [
      {
        id: 'AwsSolutions-IAM4',
        reason: 'CDK Custom Resource uses the default lambda role',
      },
    ]);
  }
}

function getPhysicalResourceId(id?: string): PhysicalResourceId {
  if (id) {
    return PhysicalResourceId.of(id);
  }
  return { id: Date.now().toString() }; // Update physical id to always fetch the latest version
}
