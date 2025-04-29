/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Construct, IConstruct } from 'constructs';
import { IVpc, Vpc, SecurityGroup, ISecurityGroup } from 'aws-cdk-lib/aws-ec2';

interface ImportedVpcBaseProps {
  /**
   * ID of the existing VPC
   */
  vpcId: string;

  /**
   * ID of the default security group
   */
  defaultSecurityGroupId: string;
}

interface ImportedVpcWithoutGatewayProps extends ImportedVpcBaseProps {
  /**
   * Does the existing VPC contain an endpoint for the
   * API gateway.
   *
   * @default true
   */
  vpcHasApiGatewayInterface: false;
}

interface ImportedVpcWithGatewayProps extends ImportedVpcBaseProps {
  /**
   * Does the existing VPC contain an endpoint for the
   * API gateway.
   *
   * @default true
   */
  vpcHasApiGatewayInterface?: true;

  /**
   * The ID of the existing API Gateway endpoint.
   * Must be set to a value if `vpcHasApiGatewayInterface` is `true`
   */
  vpcApiGatewayEndpoint: string;
}

export type ImportedVpcProps = ImportedVpcWithoutGatewayProps | ImportedVpcWithGatewayProps;

/**
 * Imports an existing VPC
 */
export class ImportedVpc extends Construct {
  readonly vpc: IVpc;
  readonly defaultSecurityGroup: ISecurityGroup;

  constructor(scope: IConstruct, id: string, private readonly props: ImportedVpcProps) {
    super(scope, id);

    this.vpc = Vpc.fromLookup(this, 'main', {
      vpcId: this.props.vpcId,
    });

    this.defaultSecurityGroup = SecurityGroup.fromLookupById(
      this,
      'DefaultSecurityGroup',
      this.props.defaultSecurityGroupId,
    );
  }

  get vpcApiGatewayEndpoint(): string {
    if (this.hasGateway(this.props)) {
      return this.props.vpcApiGatewayEndpoint;
    }
    return '';
  }

  private hasGateway(props: ImportedVpcProps): props is ImportedVpcWithGatewayProps {
    return props.vpcHasApiGatewayInterface ?? true;
  }
}
