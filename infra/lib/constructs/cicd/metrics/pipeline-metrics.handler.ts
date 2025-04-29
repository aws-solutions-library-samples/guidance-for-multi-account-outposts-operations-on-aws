/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Logger, injectLambdaContext } from '@aws-lambda-powertools/logger';
import { CloudWatchClient, PutMetricDataCommand } from '@aws-sdk/client-cloudwatch';
import { STSClient, AssumeRoleCommand } from '@aws-sdk/client-sts';
import middy from '@middy/core';
import { SNSEvent, SNSEventRecord, SNSHandler } from 'aws-lambda';

enum PipelineState {
  FAILED = 'FAILED',
  SUCCEEDED = 'SUCCEEDED',
}

const logger = new Logger({
  serviceName: 'PipelineMetrics',
});

const stsClient = new STSClient({});

async function cloudWatchClientSetup(): Promise<CloudWatchClient> {
  if (process.env.METRICS_PUBLISH_ROLE_ARN) {
    logger.info(
      `Metrics AWS account configured, using role ${process.env.METRICS_PUBLISH_ROLE_ARN} to publish to account`,
    );
    const pipelineName = process.env.PIPELINE_NAME;
    const metricsPublishRoleArn = process.env.METRICS_PUBLISH_ROLE_ARN;

    try {
      const command = new AssumeRoleCommand({
        RoleArn: metricsPublishRoleArn,
        RoleSessionName: `${pipelineName}MetricsPublisher`,
      });
      const response = await stsClient.send(command);

      if (
        response?.Credentials?.AccessKeyId &&
        response?.Credentials?.SecretAccessKey &&
        response?.Credentials?.SessionToken
      ) {
        const credentials = response.Credentials!;
        return new CloudWatchClient({
          credentials: {
            accessKeyId: credentials.AccessKeyId!,
            secretAccessKey: credentials.SecretAccessKey!,
            sessionToken: credentials.SessionToken!,
          },
          region: 'us-west-2',
        });
      }
      throw new Error('Credentials missing when assuming cross account role');
    } catch (error) {
      logger.error(`Unable to assume cross account role ${error}`);
      throw error;
    }
  }
  logger.info(`No metrics AWS account configured publishing with default credentials`);
  return new CloudWatchClient({});
}

const cloudWatchClientPromise = cloudWatchClientSetup();

/**
 * The main entry point to this lambda
 *
 * @private
 */
const lambdaHandler: SNSHandler = async (event: SNSEvent) => {
  const cloudWatchClient = await cloudWatchClientPromise;
  const commands = event.Records.flatMap((record: SNSEventRecord) => {
    const message = JSON.parse(record.Sns.Message);
    const detail = message.detail;
    const eventTime = new Date(message.time);
    const pipelineName = detail.pipeline;
    const pipelineStartTime = new Date(detail['start-time']);
    const state = detail.state;
    if (state === PipelineState.FAILED || state === PipelineState.SUCCEEDED) {
      const namespace = process.env.NAMESPACE ?? 'Custom Metrics';
      const dimensions = [
        {
          Name: 'pipeline',
          Value: pipelineName,
        },
      ];
      const stateName = `PipelineState${state}`;

      const statusCommand = new PutMetricDataCommand({
        Namespace: namespace,
        MetricData: [
          {
            MetricName: stateName,
            Unit: 'Count',
            Value: 1,
            Dimensions: dimensions,
            Timestamp: eventTime,
          },
        ],
      });

      const timeName = `PipelineExecutionTime${state}`;
      const executionTimeCommand = new PutMetricDataCommand({
        Namespace: namespace,
        MetricData: [
          {
            MetricName: timeName,
            Unit: 'Milliseconds',
            Value: eventTime.getTime() - pipelineStartTime.getTime(),
            Dimensions: dimensions,
            Timestamp: eventTime,
          },
        ],
      });

      logger.info(
        `Writing metrics for pipeline ${pipelineName} => ${stateName}:1 and ${timeName}:${
          eventTime.getTime() - pipelineStartTime.getTime()
        }`,
      );
      return [statusCommand, executionTimeCommand];
    }
    return [];
  });

  await Promise.allSettled(commands.map((cmd) => cloudWatchClient.send(cmd)));
  logger.info(`published ${commands.length} pipeline metrics`);
};

export const handler = middy(lambdaHandler).use(injectLambdaContext(logger, { clearState: true }));
