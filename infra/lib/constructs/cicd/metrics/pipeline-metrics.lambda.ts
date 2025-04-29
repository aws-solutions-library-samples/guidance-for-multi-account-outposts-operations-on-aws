/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Duration } from 'aws-cdk-lib';
import { Effect, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Architecture, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import path from 'path';
import { LambdaBaseRole } from '../../core';

export interface PipelineMetricsLambdaProps {
  /**
   * The account ID for the AWS account where metrics should be published.
   * If an account ID is not specified, metrics will be published with the default AWS credentials.
   */
  metricsAwsAccount?: string;

  /**
   * The namespace to use for published metrics
   */
  namespace?: string;

  /**
   * The pipeline that is the source of metrics.
   */
  pipelineName: string;
}

export class PipelineMetricsLambda extends NodejsFunction {
  constructor(scope: Construct, props: PipelineMetricsLambdaProps) {
    super(scope, 'MetricsHandler', {
      functionName: `${props.pipelineName}-MetricsHandler`,
      runtime: Runtime.NODEJS_20_X,
      description: 'Handles pipeline metrics published to SNS topic',
      entry: path.join(__dirname, './pipeline-metrics.handler.ts'),
      memorySize: 1024,
      timeout: Duration.seconds(6),
      architecture: Architecture.X86_64,
      role: new LambdaBaseRole(scope, 'MetricsHandlerRole'),
      environment: {
        PIPELINE_NAME: props.pipelineName,
      },
    });

    this.addToRolePolicy(
      new PolicyStatement({
        effect: Effect.ALLOW,
        actions: ['cloudwatch:PutMetricData'],
        resources: ['*'],
      }),
    );

    if (props.namespace) {
      this.addEnvironment('NAMESPACE', props.namespace);
    }

    if (props.metricsAwsAccount) {
      const metricsPublishRoleArn = `arn:aws:iam::${props.metricsAwsAccount}:role/CrossAccountMetricsPublishing`;
      this.addToRolePolicy(
        new PolicyStatement({
          effect: Effect.ALLOW,
          actions: ['sts:AssumeRole'],
          resources: [metricsPublishRoleArn],
        }),
      );

      this.addEnvironment('METRICS_PUBLISH_ROLE_ARN', metricsPublishRoleArn);
    }
  }
}
