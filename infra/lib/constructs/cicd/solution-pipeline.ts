/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Names, Stack, Stage } from 'aws-cdk-lib';
import {
  BuildEnvironmentVariableType,
  BuildSpec,
  CfnReportGroup,
  ComputeType,
  LinuxBuildImage,
} from 'aws-cdk-lib/aws-codebuild';
import { Repository } from 'aws-cdk-lib/aws-codecommit';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { CodeBuildStep, CodePipeline, CodePipelineSource, ManualApprovalStep } from 'aws-cdk-lib/pipelines';
import { NagSuppressions } from 'cdk-nag';
import { Construct, IConstruct } from 'constructs';

import { PipelineMetrics } from './metrics/pipeline-metrics';
import { PipelineNotifications } from './pipeline-notifications';

type ResourceGroupType = {
  [key: string]: {
    'files': string[];
    'file-format': 'JUNITXML' | 'CLOVERXML';
  };
};

export interface SolutionPipelineProps {
  /**
   * If provided, will be used for named resources.
   *
   * @default A unique name will be generated from the CDK construct path
   */
  namespace?: string;

  /**
   * Applies more relaxed security settings for a development environment
   *
   * @default false
   */
  isDevelopmentEnv?: boolean;

  repositoryName: string;

  branch: string;

  envName: string;

  solutionName: string;

  manualApproval?: boolean;

  /**
   * Adds a step that cleans unused assets from the deployment package.
   *
   * For builds that produce large/multiple assets totalling over 256MB, CodePipeline
   * will throw errors in the deployment stages. Setting this property
   * to `true` will add a step that cleans the package of unused files so that the
   * package stays below the limit.
   *
   * @see https://github.com/aws/aws-cdk/issues/9917
   *
   * @default false
   */
  stripUnusedAssets?: boolean;

  stages: Stage[];

  metricsNamespace?: string;
  metricsAwsAccount?: string;

  slackNotifications?: {
    channelId: string;
    workspaceId: string;
  };

  codeArtifactRepo?: {
    domain: string;
    repository: string;
    domainOwnerAccount: string;
    region: string;
    namespace?: string;
  };
}

export class SolutionPipeline extends Construct {
  constructor(scope: IConstruct, id: string, props: SolutionPipelineProps) {
    super(scope, id);

    const propsWithDefaults = {
      namespace: Names.uniqueId(this),
      ...props,
    };

    const pipelineName = `${propsWithDefaults.namespace}-${propsWithDefaults.branch.replace('/', '-')}`;

    const repository = Repository.fromRepositoryName(this, 'Repository', propsWithDefaults.repositoryName);

    const unitTestReportGroup = new CfnReportGroup(this, `UnitTestReportGroup`, {
      name: `${pipelineName}-unit-test-report`,
      deleteReports: propsWithDefaults.isDevelopmentEnv,
      type: 'TEST',
      exportConfig: {
        exportConfigType: 'NO_EXPORT',
      },
    });

    const coverageReportGroup = new CfnReportGroup(this, `CoverageReportGroup`, {
      name: `${pipelineName}-coverage-report`,
      deleteReports: propsWithDefaults.isDevelopmentEnv,
      type: 'CODE_COVERAGE',
      exportConfig: {
        exportConfigType: 'NO_EXPORT',
      },
    });

    const reports: ResourceGroupType = {};
    reports[unitTestReportGroup.attrArn] = {
      'files': ['**/**/.test/unit-test/report.xml'],
      'file-format': 'JUNITXML',
    };
    reports[coverageReportGroup.attrArn] = {
      'files': ['**/**/.test/coverage/clover.xml'],
      'file-format': 'CLOVERXML',
    };

    const synth = new CodeBuildStep('Synth', {
      input: CodePipelineSource.codeCommit(repository, propsWithDefaults.branch, {
        codeBuildCloneOutput: true,
      }),
      buildEnvironment: {
        environmentVariables: {
          STAGE: { type: BuildEnvironmentVariableType.PLAINTEXT, value: props.envName },
        },
      },
      // The CodeBuild containers switch to Node v20 by using the pre-installed "n" tool https://github.com/tj/n
      // The pipeline will use Corepack to determine the appropriate package manager to use https://nodejs.org/docs/latest-v20.x/api/corepack.html
      // The pnpm version is specified in the top level packageManager setting https://nodejs.org/docs/latest-v20.x/api/packages.html#packagemanager
      installCommands: [`n 20`, `corepack enable`],
      commands: [
        ...(propsWithDefaults.codeArtifactRepo
          ? [
              // eslint-disable-next-line prefer-template
              `aws codeartifact login --tool npm --repository ${propsWithDefaults.codeArtifactRepo.repository}` +
                ` --domain ${propsWithDefaults.codeArtifactRepo.domain}` +
                ` --domain-owner ${propsWithDefaults.codeArtifactRepo.domainOwnerAccount}` +
                ` --region ${propsWithDefaults.codeArtifactRepo.region}` +
                (propsWithDefaults.codeArtifactRepo.namespace
                  ? ` --namespace ${propsWithDefaults.codeArtifactRepo.namespace}`
                  : ''),
            ]
          : []),
        'pnpm initial-setup',
        'pnpm -r lint',
        'pnpm -r test',
        'cd cli',
        `pnpm cli synth --stage ${propsWithDefaults.envName}`,
      ],
      rolePolicyStatements: [
        new PolicyStatement({
          actions: ['sts:AssumeRole'],
          resources: ['*'],
          conditions: {
            StringEquals: {
              'iam:ResourceTag/aws-cdk:bootstrap-role': 'lookup',
            },
          },
        }),
        ...(props.codeArtifactRepo
          ? [
              new PolicyStatement({
                actions: ['codeartifact:GetAuthorizationToken'],
                resources: [
                  Stack.of(this).formatArn({
                    account: propsWithDefaults.codeArtifactRepo!.domainOwnerAccount,
                    region: propsWithDefaults.codeArtifactRepo!.region,
                    service: 'codeartifact',
                    resource: 'domain',
                    resourceName: propsWithDefaults.codeArtifactRepo!.domain,
                  }),
                ],
              }),
              new PolicyStatement({
                actions: ['codeartifact:ReadFromRepository', 'codeartifact:GetRepositoryEndpoint'],
                resources: [
                  Stack.of(this).formatArn({
                    account: propsWithDefaults.codeArtifactRepo!.domainOwnerAccount,
                    region: propsWithDefaults.codeArtifactRepo!.region,
                    service: 'codeartifact',
                    resource: 'repository',
                    resourceName: `${propsWithDefaults.codeArtifactRepo!.domain}/${
                      propsWithDefaults.codeArtifactRepo!.repository
                    }`,
                  }),
                ],
              }),
              new PolicyStatement({
                actions: ['sts:GetServiceBearerToken'],
                resources: ['*'],
                conditions: {
                  StringEquals: {
                    'sts:AWSServiceName': 'codeartifact.amazonaws.com',
                  },
                },
              }),
            ]
          : []),
      ],
      primaryOutputDirectory: 'infra/cdk.out',
      partialBuildSpec: BuildSpec.fromObject({
        version: '0.2',
        reports,
      }),
    });

    const pipeline = new CodePipeline(this, 'Pipeline', {
      pipelineName,
      codeBuildDefaults: {
        rolePolicy: [
          new PolicyStatement({
            actions: ['codecommit:GitPull'],
            resources: [
              Stack.of(this).formatArn({
                region: '*',
                service: 'codecommit',
                resource: '*',
              }),
            ],
          }),
          new PolicyStatement({
            actions: [
              'codebuild:CreateReport',
              'codebuild:UpdateReport',
              'codebuild:BatchPutTestCases',
              'codebuild:BatchPutCodeCoverages',
            ],
            resources: [unitTestReportGroup.attrArn, coverageReportGroup.attrArn],
          }),
        ],
        buildEnvironment: {
          computeType: ComputeType.LARGE,
          buildImage: LinuxBuildImage.STANDARD_7_0, // This image is currently the default but we specify it here to avoid surprises.
        },
      },
      crossAccountKeys: true,
      enableKeyRotation: true,
      selfMutation: true,
      publishAssetsInParallel: true,
      dockerEnabledForSynth: true,
      synth,
    });

    if (propsWithDefaults.manualApproval) {
      pipeline.addWave('Manual-Approval', {
        pre: [
          new ManualApprovalStep('Approval', {
            comment: 'Verify Commit before approving!',
          }),
        ],
      });
    }

    if (propsWithDefaults.stripUnusedAssets) {
      const stripUnusedAssetsFromPipelineArtifact = new CodeBuildStep('StripAssetsFromAssembly', {
        input: pipeline.cloudAssemblyFileSet,
        commands: [
          "cross_region_replication_buckets=$(grep BucketName cross-region-stack-* | awk -F 'BucketName' '{print $2}' | tr -d ': ' | tr -d '\"' | tr -d ',')",
          // eslint-disable-next-line no-template-curly-in-string
          'S3_PATH=${CODEBUILD_SOURCE_VERSION#"arn:aws:s3:::"}',
          'ZIP_ARCHIVE=$(basename $S3_PATH)',
          'ls',
          'rm -rfv asset.*',
          'zip -r -q -A $ZIP_ARCHIVE *',
          'ls',
          'aws s3 cp $ZIP_ARCHIVE s3://$S3_PATH',
          // eslint-disable-next-line no-template-curly-in-string
          'object_location=${S3_PATH#*/}',
          'for bucket in $cross_region_replication_buckets; do aws s3 cp $ZIP_ARCHIVE s3://$bucket/$object_location; done',
        ],
        rolePolicyStatements: [
          new PolicyStatement({
            actions: ['s3:*'],
            resources: ['*'],
          }),
          new PolicyStatement({
            actions: ['kms:GenerateDataKey'],
            resources: ['*'],
          }),
        ],
      });

      pipeline.addWave('BeforeStageDeploy', {
        pre: [stripUnusedAssetsFromPipelineArtifact],
      });
    }

    propsWithDefaults.stages.forEach((stage) => pipeline.addStage(stage));

    pipeline.buildPipeline();

    const pipelineMetrics = new PipelineMetrics(this, 'PipelineMetrics', {
      pipeline: pipeline.pipeline,
      namespace: props.metricsNamespace,
      metricsAwsAccount: props.metricsAwsAccount,
    });

    if (propsWithDefaults.slackNotifications) {
      new PipelineNotifications(this, 'PipelineNotifications', {
        pipeline: pipeline.pipeline,
        slack: propsWithDefaults.slackNotifications,
      });
    }

    NagSuppressions.addResourceSuppressions(
      pipeline,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'Grant permissions to access artifact buckets and the codecommit repository',
          appliesTo: [
            'Action::kms:ReEncrypt*',
            'Action::kms:GenerateDataKey*',
            'Action::s3:GetObject*',
            'Action::s3:GetBucket*',
            'Action::s3:List*',
            'Action::s3:Abort*',
            'Action::s3:DeleteObject*',
            {
              regex: '/^Resource::(.*)\\/*$/g',
            },
            'Resource::*',
          ],
        },
      ],
      true,
    );

    NagSuppressions.addResourceSuppressions(
      pipelineMetrics,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'Grant permissions to pipeline metrics',
          appliesTo: ['Resource::*'],
        },
      ],
      true,
    );
  }
}
