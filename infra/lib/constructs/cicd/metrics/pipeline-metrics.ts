/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Pipeline } from 'aws-cdk-lib/aws-codepipeline';
import { LambdaSubscription } from 'aws-cdk-lib/aws-sns-subscriptions';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { Construct, IConstruct } from 'constructs';
import { PipelineNotifications } from '../pipeline-notifications';
import { PipelineMetricsLambda } from './pipeline-metrics.lambda';

export interface PipelineMetricsProps {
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
   * The pipeline to collect and publish metrics about.
   */
  pipeline: Pipeline;
}

/**
 * Adds resources necessary to collect and process event metrics from a CodeCommit pipeline
 */
export class PipelineMetrics extends Construct {
  constructor(scope: IConstruct, id: string, props: PipelineMetricsProps) {
    super(scope, id);

    const pipeline = new PipelineNotifications(this, 'PipelineMetricsNotification', {
      pipeline: props.pipeline,
      events: [
        'codepipeline-pipeline-pipeline-execution-started',
        'codepipeline-pipeline-pipeline-execution-failed',
        'codepipeline-pipeline-pipeline-execution-canceled',
        'codepipeline-pipeline-pipeline-execution-succeeded',
      ],
      metrics: true,
    });

    const metricsHandlerLambda: IFunction = new PipelineMetricsLambda(this, {
      pipelineName: props.pipeline.pipelineName,
      metricsAwsAccount: props.metricsAwsAccount,
      namespace: props.namespace,
    });

    pipeline.topic.addSubscription(new LambdaSubscription(metricsHandlerLambda, {}));
    pipeline.topicKey.grantDecrypt(metricsHandlerLambda);
  }
}
