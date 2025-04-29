/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Stack } from 'aws-cdk-lib';
import type { IDistribution } from 'aws-cdk-lib/aws-cloudfront';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import type { IBucket } from 'aws-cdk-lib/aws-s3';
import { Asset } from 'aws-cdk-lib/aws-s3-assets';
import { BucketDeployment, Source } from 'aws-cdk-lib/aws-s3-deployment';
import { NagSuppressions } from 'cdk-nag';
import { Construct, IConstruct } from 'constructs';
import { LambdaBaseRole } from '../core/lambda-base-role';
import { SettingsFile } from './website-settings.interfaces';
import { WebsiteSettingsDeployment } from './website-settings.deployment';

export interface WebsiteDeploymentProps {
  /**
   * Local path to the compiled and minified static website assets
   */
  webAssetPath: string;

  /**
   * The bucket to deploy the website to
   */
  websiteBucket: IBucket;

  /**
   * The prefix to upload the website to in the website bucket.
   * This is useful when you want to deploy multiple websites to a single bucket.
   *
   * @default '/'
   */
  websiteBucketPrefix?: string;

  /**
   * Website settings to be deployed in the settings.json file at the root of the website
   */
  websiteSettings: SettingsFile;

  /**
   * If the website is hosted on CloudFront, pass
   * the CloudFront distribution here to make sure
   * that an invalidation is issued after the deployment.
   */
  distribution?: IDistribution;

  /**
   * The runtime to use for the lambda function.
   *
   * Note: NodeJS v20 is not available in all regions yet.
   * If you encounter deployment errors, provide an older runtime version here.
   *
   * @default Runtime.NODEJS_20_X
   */
  runtime?: Runtime;
}

/**
 * Deploys a website from a local folder to an S3 Bucket
 */
export class WebsiteDeployment extends Construct {
  constructor(scope: IConstruct, id: string, props: WebsiteDeploymentProps) {
    super(scope, id);

    const exclude = ['settings.json']; // Settings are deployed by the custom resource `WebsiteSettingsDeployment`

    const source = new Asset(this, 'UIAsset', {
      path: props.webAssetPath,
      exclude,
    });

    const deploymentRole = new LambdaBaseRole(this, 'WebsiteBucketDeployRole');

    source.bucket.grantRead(deploymentRole);
    props.websiteBucket.grantReadWrite(deploymentRole);

    new BucketDeployment(this, 'WebsiteBucketDeploy', {
      sources: [Source.bucket(source.bucket, source.s3ObjectKey)],
      destinationBucket: props.websiteBucket,
      destinationKeyPrefix: props.websiteBucketPrefix,
      distribution: props.distribution,
      role: deploymentRole,
      exclude,
    });

    new WebsiteSettingsDeployment(this, 'WebsiteSettingsDeployment', {
      websiteBucket: props.websiteBucket,
      websiteBucketPrefix: props.websiteBucketPrefix,
      websiteSettings: props.websiteSettings,
    });

    Stack.of(this)
      .node.findAll()
      .filter((construct) => construct.node.path.includes('Custom::CDKBucketDeployment'))
      .forEach((bucketDeployment) =>
        NagSuppressions.addResourceSuppressions(bucketDeployment, [
          {
            id: 'AwsSolutions-L1',
            // TODO: Remove this suppression when the below statement is no longer true
            reason: 'Internal CDK Lambda, has not been updated to the latest runtime yet.',
          },
        ]),
      );

    NagSuppressions.addResourceSuppressions(
      deploymentRole,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason:
            'The exact name of the CDK Bucket deployment Lambda is auto-generated ' +
            'based on the stack name, so we can only scope to a prefix. ' +
            'Also, we need access to all assets.',
          appliesTo: [
            'Action::s3:GetObject*',
            'Action::s3:GetBucket*',
            'Action::s3:List*',
            'Action::s3:DeleteObject*',
            'Action::s3:Abort*',
            'Action::kms:ReEncrypt*',
            'Action::kms:GenerateDataKey*',
            { regex: /^Resource::(.*):s3:::cdk-(.*)-assets-(.*)\/\*/g.toString() },
          ],
        },
        {
          id: 'AwsSolutions-IAM5',
          reason: 'Access to cloudwatch logs',
          appliesTo: [{ regex: /^Resource::(.*):logs:(.*):log-group:\/aws\/lambda\//g.toString() }],
        },
      ],
      true,
    );

    NagSuppressions.addResourceSuppressionsByPath(
      Stack.of(this),
      `${deploymentRole.node.path}/DefaultPolicy`,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'Access to the WebsiteBucket for deployment',
          appliesTo: [{ regex: `/^Resource::<(.*)${props.websiteBucket.node.id}(.*).Arn>\\/\\*/g` }],
        },
      ],
      true,
    );

    if (props.distribution) {
      NagSuppressions.addResourceSuppressions(
        deploymentRole,
        [
          {
            id: 'AwsSolutions-IAM5',
            reason: 'CDK adds permissions to invalidate ALL cloudfront distributions, which adds a star resource',
            appliesTo: ['Resource::*'],
          },
        ],
        true,
      );
    }
  }
}
