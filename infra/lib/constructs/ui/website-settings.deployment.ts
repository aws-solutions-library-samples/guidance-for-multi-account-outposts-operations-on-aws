/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Stack } from 'aws-cdk-lib';
import type { IBucket } from 'aws-cdk-lib/aws-s3';
import { NagSuppressions } from 'cdk-nag';
import { Construct, IConstruct } from 'constructs';
import { AwsCustomResource, PhysicalResourceId } from 'aws-cdk-lib/custom-resources';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { SettingsFile } from './website-settings.interfaces';

export interface WebsiteSettingsDeploymentProps {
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
}

/**
 * Deploys website settings to the bucket
 */
export class WebsiteSettingsDeployment extends Construct {
  constructor(scope: IConstruct, id: string, props: WebsiteSettingsDeploymentProps) {
    super(scope, id);

    new AwsCustomResource(this, 'DeployWebsiteSettings', {
      onUpdate: {
        service: 'S3',
        action: 'putObject',
        parameters: {
          Body: JSON.stringify(props.websiteSettings),
          Bucket: props.websiteBucket.bucketName,
          Key: 'settings.json',
        },
        physicalResourceId: PhysicalResourceId.of(`DeployWebsiteSettings${Date.now().toString()}`),
      },
      policy: {
        statements: [
          new PolicyStatement({
            actions: ['s3:PutObject'],
            resources: [`${props.websiteBucket.bucketArn}/${props.websiteBucketPrefix || ''}settings.json`],
          }),
          new PolicyStatement({
            actions: ['kms:GenerateDataKey'],
            resources: [props.websiteBucket.encryptionKey!.keyArn],
          }),
        ],
      },
    });

    const customResourceFunctionId = `AWS${AwsCustomResource.PROVIDER_FUNCTION_UUID.replaceAll('-', '')}`;
    Stack.of(this)
      .node.findAll()
      // the custom resource id is hardcoded https://github.com/aws/aws-cdk/blob/840ec977b09a48395c6be411250836edbc81b14c/packages/aws-cdk-lib/custom-resources/lib/aws-custom-resource/aws-custom-resource.ts#L411
      .filter((construct) => construct.node.path.includes(customResourceFunctionId))
      .forEach((deploymentWebsiteSettings) =>
        NagSuppressions.addResourceSuppressions(deploymentWebsiteSettings, [
          {
            id: 'AwsSolutions-IAM4',
            reason: 'Custom resources uses Lambda basic execution role',
            appliesTo: ['Policy::arn:<AWS::Partition>:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole'],
          },
          {
            id: 'AwsSolutions-L1',
            reason:
              'Custom resource provider function created by the CDK and the runtime version will be updated in future releases',
          },
        ]),
      );
  }
}
