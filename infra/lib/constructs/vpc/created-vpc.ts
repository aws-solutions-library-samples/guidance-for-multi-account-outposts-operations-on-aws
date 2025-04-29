/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Construct, IConstruct } from 'constructs';
import { LogGroup } from 'aws-cdk-lib/aws-logs';
import {
  Vpc,
  InterfaceVpcEndpointAwsService,
  InterfaceVpcEndpoint,
  GatewayVpcEndpointAwsService,
  SubnetType,
  SecurityGroup,
  ISecurityGroup,
  VpcProps,
  FlowLog,
  FlowLogResourceType,
  FlowLogDestination,
} from 'aws-cdk-lib/aws-ec2';
import { Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { RemovalPolicy } from 'aws-cdk-lib';

export interface CreatedVpcProps {
  /**
   * Should a VPC endpoint be created for the API Gateway.
   *
   * @default true
   */
  vpcHasApiGatewayInterface?: boolean;

  /**
   * Additional options to set in the VPC
   */
  vpcOptions?: VpcProps;

  /**
   * If set to true, all logging data will be deleted when the resource is destroyed
   *
   * @default false
   */
  isDevelopmentEnv?: boolean;

  /**
   * By default, the VPC is created with a flow log.
   *
   * The creation of the flow log can be suppressed by setting `noFlowLog` to `true`.
   *
   * @see https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html
   *
   * @default false
   */
  noFlowLog?: boolean;
}

/**
 * Creates a VPC with default options. Recommended for development only.
 */
export class CreatedVpc extends Construct {
  readonly vpc: Vpc;
  readonly defaultSecurityGroup: ISecurityGroup;
  private vpcApiGatewayInterface?: InterfaceVpcEndpoint;

  constructor(scope: IConstruct, id: string, private readonly props: CreatedVpcProps) {
    super(scope, id);

    const removalPolicy = props.isDevelopmentEnv ? RemovalPolicy.DESTROY : RemovalPolicy.RETAIN;

    this.vpc = new Vpc(this, 'main', this.props.vpcOptions);
    if (this.props.vpcHasApiGatewayInterface ?? true) {
      this.vpcApiGatewayInterface = this.vpc.addInterfaceEndpoint('ApiEndpoint', {
        service: InterfaceVpcEndpointAwsService.APIGATEWAY,
      });
    }

    this.defaultSecurityGroup = SecurityGroup.fromSecurityGroupId(
      this,
      'DefaultSecurityGroup',
      this.vpc.vpcDefaultSecurityGroup,
    );

    // Add a DynamoDB endpoint
    this.vpc.addGatewayEndpoint('DynamoDbEndpoint', {
      service: GatewayVpcEndpointAwsService.DYNAMODB,
      subnets: [{ subnetType: SubnetType.PRIVATE_WITH_EGRESS }],
    });

    // Add an S3 endpoint
    this.vpc.addGatewayEndpoint('S3Endpoint', {
      service: GatewayVpcEndpointAwsService.S3,
      subnets: [{ subnetType: SubnetType.PRIVATE_WITH_EGRESS }],
    });

    // The VPC needs an SSM interface endpoint to safely communicate with SSM
    this.vpc.addInterfaceEndpoint('SsmEndpoint', {
      service: InterfaceVpcEndpointAwsService.SSM,
    });

    // Add a flow log
    if (!props.noFlowLog) {
      const logGroup = new LogGroup(this, 'FlowLogGroup', {
        removalPolicy,
      });

      const role = new Role(this, 'FlowLogAccessRole', {
        assumedBy: new ServicePrincipal('vpc-flow-logs.amazonaws.com'),
      });

      new FlowLog(this, 'FlowLog', {
        resourceType: FlowLogResourceType.fromVpc(this.vpc),
        destination: FlowLogDestination.toCloudWatchLogs(logGroup, role),
      });
    }
  }

  get vpcApiGatewayEndpoint(): string {
    return this.vpcApiGatewayInterface?.vpcEndpointId ?? '';
  }
}
