/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Duration, Stack } from 'aws-cdk-lib';
import { Metric } from 'aws-cdk-lib/aws-cloudwatch';
import { EventBus, Rule } from 'aws-cdk-lib/aws-events';
import { EventBus as EventBusTarget } from 'aws-cdk-lib/aws-events-targets';
import {
  AccountPrincipal,
  Effect,
  IRole,
  ManagedPolicy,
  PolicyDocument,
  PolicyStatement,
  Role,
  ServicePrincipal,
} from 'aws-cdk-lib/aws-iam';
import { Function } from 'aws-cdk-lib/aws-lambda';
import { NagSuppressions } from 'cdk-nag';
import { IConstruct } from 'constructs';

import { tenantEventPattern } from '../config/tenant-event-pattern';
import { ResourceNames } from '../utils/resource-names';

export interface TenantMetricsStackProps {
  config: ApplicationConfig;
  tenantAccount: string;
  eventBus: EventBus;
  interventionLambda: Function;
}

export class TenantMetricsStack extends Stack {
  readonly testMetric: Metric;
  readonly metrics: Metric[];
  readonly lookupRole: IRole;
  readonly interventionRole: IRole;
  private readonly outpostRegion: string;

  constructor(scope: IConstruct, id: string, props: TenantMetricsStackProps) {
    super(scope, id, {
      description: 'Tenant Metrics',
      env: {
        account: props.tenantAccount,
      },
    });

    const instanceTypes = props.config.outpostConfig?.ec2Types ?? [];
    const volumeTypes = props.config.outpostConfig?.volumeTypes ?? [];
    this.outpostRegion = props.config.awsRegion;

    this.lookupRole = new Role(this, 'LookupRole', {
      assumedBy: new AccountPrincipal(props.config.awsAccount),
      roleName: ResourceNames.lookupRoleName(props.config.namespace),
      inlinePolicies: {
        ec2Lookup: new PolicyDocument({
          statements: [
            new PolicyStatement({
              actions: ['ec2:DescribeInstances'],
              resources: ['*'],
            }),
          ],
        }),
      },
    });

    NagSuppressions.addResourceSuppressions(this.lookupRole, [
      { id: 'AwsSolutions-IAM5', reason: 'Read-only access to all ec2 is needed', appliesTo: ['Resource::*'] },
    ]);

    let tenantConsoleAccessRole;

    if (props.config.tenantRoleName) {
      tenantConsoleAccessRole = Role.fromRoleName(this, 'TenantRole', props.config.tenantRoleName);
    } else {
      tenantConsoleAccessRole = new Role(this, 'TenantConsoleAccessRole', {
        assumedBy: new AccountPrincipal(props.tenantAccount),
        roleName: ResourceNames.tenantRoleName(props.config.namespace),
        managedPolicies: ['AmazonS3OutpostsFullAccess', 'AmazonEC2FullAccess'].map(
          ManagedPolicy.fromAwsManagedPolicyName,
        ),
        // probably not necessary to explicitly deny IAM permissions
        inlinePolicies: {
          DenyIAM: new PolicyDocument({
            statements: [
              new PolicyStatement({
                effect: Effect.DENY,
                actions: ['iam:DeletePolicy', 'iam:DetachRolePolicy'],
                resources: ['*'],
              }),
            ],
          }),
        },
      });

      NagSuppressions.addResourceSuppressions(tenantConsoleAccessRole, [
        { id: 'AwsSolutions-IAM4', reason: 'Placeholder for more scoped policy' },
      ]);
    }

    this.createEC2InterventionPolicies(instanceTypes, props.config);

    this.createS3InternventionPolicies(props.config);

    this.createEBSInterventionPolicies(volumeTypes, props.config);

    const ec2Actions: string[] = ['ec2:DescribeInstances'];

    if (props.config.ec2InterventionMode === 'stop') {
      ec2Actions.push('ec2:StopInstances');
    } else if (props.config.ec2InterventionMode === 'terminate') {
      ec2Actions.push('ec2:TerminateInstances');
    }

    // The role that the intervention lambda assumes in order to make changes to the console access role
    this.interventionRole = new Role(this, 'InterventionRole', {
      assumedBy: new AccountPrincipal(props.config.awsAccount),
      roleName: ResourceNames.interventionRoleName(props.config.namespace),
      inlinePolicies: {
        editConsoleRole: new PolicyDocument({
          statements: [
            new PolicyStatement({
              actions: ['iam:AttachRolePolicy', 'iam:DetachRolePolicy'],
              resources: [tenantConsoleAccessRole.roleArn],
            }),
            new PolicyStatement({
              actions: ec2Actions,
              resources: ['*'],
            }),
          ],
        }),
      },
    });

    this.interventionRole.grantAssumeRole(props.interventionLambda.role!);

    NagSuppressions.addResourceSuppressions(
      this.interventionRole,
      [{ id: 'AwsSolutions-IAM5', appliesTo: ['Resource::*'], reason: 'Needs access to EC2 for intervention' }],
      true,
    );

    this.testMetric = new Metric({
      namespace: 'AWS/Outposts',
      metricName: 'ResourceCount',
      account: props.tenantAccount,
    });

    this.metrics = [...this.ec2Metrics(instanceTypes), ...this.s3Metrics()];

    const ownerEventBusRule = new Rule(this, 'PushEventsToOwner', {
      eventPattern: tenantEventPattern,
    });

    const eventPutRole = new Role(this, 'PutEventsRole', {
      assumedBy: new ServicePrincipal('events.amazonaws.com'),
    });

    props.eventBus.grantPutEventsTo(eventPutRole);

    ownerEventBusRule.addTarget(
      new EventBusTarget(props.eventBus, {
        role: eventPutRole,
      }),
    );
  }

  private createEBSInterventionPolicies(volumeTypes: string[], config: ApplicationConfig) {
    volumeTypes.forEach((volumeType) => {
      const managedPolicyName = ResourceNames.denyCreateVolumePolicyName(config.namespace, volumeType);
      new ManagedPolicy(this, managedPolicyName, {
        managedPolicyName,
        statements: [
          new PolicyStatement({
            effect: Effect.DENY,
            actions: ['ec2:CreateVolume'],
            resources: ['*'],
            conditions: {
              StringEquals: {
                'ec2:VolumeType': volumeType,
                'aws:RequestedRegion': this.outpostRegion,
              },
            },
          }),
        ],
      });
    });
  }
  private createEC2InterventionPolicies(instanceTypes: string[], config: ApplicationConfig) {
    for (const instanceType of instanceTypes) {
      const managedPolicyName = ResourceNames.denyRunInstancePolicyName(config.namespace, instanceType);
      new ManagedPolicy(this, managedPolicyName, {
        managedPolicyName,
        statements: [
          new PolicyStatement({
            effect: Effect.DENY,
            actions: ['ec2:RunInstances'], // ec2:RunInstances https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_RunInstances.html
            resources: ['*'],
            conditions: {
              StringEquals: {
                'ec2:InstanceType': instanceType,
                'aws:RequestedRegion': this.outpostRegion,
              },
            },
          }),
        ],
      });
    }
  }
  private createS3InternventionPolicies(config: ApplicationConfig) {
    const managedPolicyName = ResourceNames.denyS3OutpostsPolicyName(config.namespace);
    new ManagedPolicy(this, managedPolicyName, {
      managedPolicyName,
      statements: [
        new PolicyStatement({
          effect: Effect.DENY,
          actions: ['s3-outposts:CreateBucket', 's3-outposts:PutObject'],
          resources: ['*'],
          conditions: {
            StringEquals: {
              'aws:RequestedRegion': this.outpostRegion,
            },
          },
        }),
      ],
    });
  }
  // cannot see AW/Outposts metrics from a tenant account on the console. may not be applicable
  private ec2Metrics = (instanceTypes: string[]) =>
    instanceTypes.map(
      (instanceType) =>
        new Metric({
          namespace: 'AWS/Outposts',
          metricName: 'UsedInstanceType_Count',
          account: this.account,
          period: Duration.minutes(5),
          dimensionsMap: { Account: this.account, InstanceType: instanceType },
        }),
    );
  private s3Metrics = () => [
    new Metric({
      namespace: 'AWS/S3Outposts',
      metricName: 'AccountUsedBytes',
      account: this.account,
      period: Duration.minutes(5),
      dimensionsMap: { AccountId: this.account },
    }),
  ];
}
