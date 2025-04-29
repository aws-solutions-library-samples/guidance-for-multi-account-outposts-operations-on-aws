/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Annotations } from 'aws-cdk-lib';
import { SlackChannelConfiguration } from 'aws-cdk-lib/aws-chatbot';
import { Pipeline } from 'aws-cdk-lib/aws-codepipeline';
import { DetailType, NotificationRule } from 'aws-cdk-lib/aws-codestarnotifications';
import { ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { Key } from 'aws-cdk-lib/aws-kms';
import { Subscription, SubscriptionProtocol, Topic } from 'aws-cdk-lib/aws-sns';
import { Construct, IConstruct } from 'constructs';

const DEFAULT_NOTIFICATION_EVENTS = [
  'codepipeline-pipeline-pipeline-execution-failed',
  'codepipeline-pipeline-manual-approval-needed',
];

export interface Slack {
  /**
   * The ID of the Slack channel.
   *
   * To get the ID, open Slack, right click on the channel name in the left pane, then choose Copy Link.
   * The channel ID is the 9-character string at the end of the URL. For example, ABCBBLZZZ.
   */
  channelId: string;

  /**
   * The ID of the Slack workspace authorized with AWS Chatbot.
   *
   * To get the workspace ID, you must perform the initial authorization flow with Slack in the AWS Chatbot console.
   * Then you can copy and paste the workspace ID from the console.
   * For more details, see steps 1-4 in Setting Up AWS Chatbot with Slack in the AWS Chatbot User Guide.
   * @see https://docs.aws.amazon.com/chatbot/latest/adminguide/setting-up.html#Setup_intro
   */
  workspaceId: string;
}

export interface PipelineNotificationsProps {
  /**
   * These are the events that CI/CD Notification Rule is listening to
   *
   * @default [execution-failed,approval-needed]
   * @see https://docs.aws.amazon.com/dtconsole/latest/userguide/concepts.html#events-ref-pipeline
   */
  events?: string[];

  /**
   * Email to be used for approval notifications.
   * SNS Topic will be created if email provided
   */
  emails?: string[];

  /**
   * Slack Channel Configuration to add as target to Event Notification Rule
   */
  slack?: Slack;

  /**
   * Indicates whether these Pipeline Notifications are to be used for metrics collection
   */
  metrics?: boolean;

  /**
   * The pipeline that is the source of notifications.
   *
   * If you are using a CDK `CodePipeline`:
   * - Pass `myPipeline.pipeline`
   * - Build your CDK pipeline first using `myPipeline.buildPipeline()`
   */
  pipeline: Pipeline;
}

/**
 * Adds email and/or slack notifications to a CodeCommit pipeline
 */
export class PipelineNotifications extends Construct {
  public readonly topicKey: Key;
  public readonly topic: Topic;

  constructor(scope: IConstruct, id: string, props: PipelineNotificationsProps) {
    super(scope, id);

    const pipelineName = props.pipeline.pipelineName;

    if (!props.emails && !props.slack && !props.metrics) {
      Annotations.of(this).addError(
        'No notification targets specified. If these pipeline notifications are to be used for metrics collection, specify the `metrics` flag. If these notifications are for communication, specify either emails, slack or both.',
      );
    }

    this.topicKey = new Key(scope, `${id}-PipelineNotificationsTopicKey`, {
      enableKeyRotation: true,
    });

    this.topic = new Topic(this, 'Topic', {
      topicName: `${pipelineName}-${props.metrics ? 'Metrics' : ''}Topic`,
      masterKey: this.topicKey,
    });

    const codeStar = new ServicePrincipal('codestar-notifications.amazonaws.com');
    this.topic.grantPublish({
      grantPrincipal: codeStar,
    });
    this.topicKey.grantEncryptDecrypt(codeStar);

    props.emails?.forEach(
      (endpoint, idx) =>
        new Subscription(this, `Subscription${idx}`, {
          topic: this.topic,
          protocol: SubscriptionProtocol.EMAIL,
          endpoint,
        }),
    );

    if (props.slack) {
      new SlackChannelConfiguration(this, 'SlackChannel', {
        slackChannelConfigurationName: `${pipelineName}-updates`,
        slackChannelId: props.slack.channelId,
        slackWorkspaceId: props.slack.workspaceId,
        notificationTopics: [this.topic],
      });
    }

    new NotificationRule(this, 'PipelineNotification', {
      detailType: DetailType.BASIC,
      events: props.events ?? DEFAULT_NOTIFICATION_EVENTS,
      notificationRuleName: `${pipelineName}-${props.metrics ? 'Metrics' : ''}Rule`,
      source: props.pipeline,
      targets: [this.topic],
    });
  }
}
