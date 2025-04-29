/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Names } from 'aws-cdk-lib';
import { BuildSpec, LinuxBuildImage, Project } from 'aws-cdk-lib/aws-codebuild';
import { Repository } from 'aws-cdk-lib/aws-codecommit';
import { Artifact, Pipeline } from 'aws-cdk-lib/aws-codepipeline';
import { CodeBuildAction, CodeCommitSourceAction } from 'aws-cdk-lib/aws-codepipeline-actions';
import { NagSuppressions } from 'cdk-nag';
import { Construct, IConstruct } from 'constructs';

import { SecureBucket } from '../core';

export interface CodeScanPipelineProps {
  /**
   * If provided, will be used for named resources.
   *
   * @default A unique name will be generated from the CDK construct path
   */
  namespace?: string;

  repositoryName: string;

  branch: string;
}

export class CodeScanPipeline extends Construct {
  constructor(scope: IConstruct, id: string, props: CodeScanPipelineProps) {
    super(scope, id);

    const propsWithDefaults = {
      namespace: Names.uniqueId(this),
      ...props,
    };

    const pipelineName = `${propsWithDefaults.namespace}-codescan-${propsWithDefaults.branch.replace('/', '-')}`;

    const repository = Repository.fromRepositoryName(this, 'Repository', propsWithDefaults.repositoryName);

    const pipeline = new Pipeline(this, pipelineName, { pipelineName, enableKeyRotation: true });

    const scanReportBucket = new SecureBucket(this, 'CodeScanBucket');

    const ASHReleaseTag = '1.2.0-e-06Mar2024';
    const ASHFolder = '/tmp/ash';
    const codeScanProject = new Project(this, `${propsWithDefaults.namespace}-codebuild`, {
      environment: {
        buildImage: LinuxBuildImage.AMAZON_LINUX_2_5,
        privileged: true,
      },
      buildSpec: BuildSpec.fromObject({
        version: '0.2',
        phases: {
          install: {
            commands: [
              `echo Cloning ASH ${ASHReleaseTag} into ${ASHFolder}`,
              `git clone --branch ${ASHReleaseTag} --depth 1 https://github.com/awslabs/automated-security-helper.git ${ASHFolder}`,
            ],
          },
          pre_build: {
            commands: [
              // eslint-disable-next-line no-template-curly-in-string
              'export codecommit_commit_id=${CODEBUILD_RESOLVED_SOURCE_VERSION}',
              // eslint-disable-next-line no-template-curly-in-string
              `export s3_bucket=${scanReportBucket.s3UrlForObject()}`,
              'export report_name=ash_report.txt',
              // eslint-disable-next-line no-template-curly-in-string
              'export report_location=${s3_bucket}/year=$(date +%Y)/month=$(date +%m)/day=$(date +%d)/commit=${codecommit_commit_id}/${report_name}',
            ],
          },
          build: {
            commands: [
              'echo Running ASH...',
              // eslint-disable-next-line no-template-curly-in-string
              'cd ${CODEBUILD_SRC_DIR}',
              `if ${ASHFolder}/ash --source-dir .; then echo scan completed; else exit 1;fi`,
            ],
          },
          post_build: {
            commands: [
              // eslint-disable-next-line no-template-curly-in-string
              'echo Uploading report to ${report_location}',
              // eslint-disable-next-line no-template-curly-in-string
              'aws s3 cp ash_output/aggregated_results.txt ${report_location}',
            ],
          },
        },
      }),
    });

    scanReportBucket.grantPut(codeScanProject);

    const sourceOutput = new Artifact();

    pipeline.addStage({
      stageName: 'SourceRepository',
      actions: [
        new CodeCommitSourceAction({
          actionName: 'SourceRepository',
          branch: propsWithDefaults.branch,
          output: sourceOutput,
          repository,
        }),
      ],
    });

    pipeline.addStage({
      stageName: 'CodeScan',
      actions: [
        new CodeBuildAction({
          actionName: 'CodeScan',
          project: codeScanProject,
          input: sourceOutput,
        }),
      ],
    });

    NagSuppressions.addResourceSuppressions(scanReportBucket, [
      {
        id: 'AwsSolutions-S1',
        reason: 'Access logs disabled for the bucket holding code scan results',
      },
    ]);

    NagSuppressions.addResourceSuppressions(
      pipeline,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'Grant permissions to access artifact buckets',
          appliesTo: [
            'Action::s3:GetObject*',
            'Action::s3:GetBucket*',
            'Action::s3:List*',
            'Action::s3:Abort*',
            'Action::s3:DeleteObject*',
            'Action::kms:GenerateDataKey*',
            'Action::kms:ReEncrypt*',
            {
              regex: '/^Resource::(.*)\\/*$/g',
            },
          ],
        },
      ],
      true,
    );

    NagSuppressions.addResourceSuppressions(
      codeScanProject,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'Grant permissions to access artifact buckets',
          appliesTo: [
            'Action::s3:GetObject*',
            'Action::s3:GetBucket*',
            'Action::s3:List*',
            'Action::s3:Abort*',
            'Action::kms:GenerateDataKey*',
            'Action::kms:ReEncrypt*',
            {
              regex: '/^Resource::(.*)\\/*$/g',
            },
          ],
        },
      ],
      true,
    );
  }
}
