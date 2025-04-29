/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Aws, Stack, Stage } from 'aws-cdk-lib';
import { NagSuppressions } from 'cdk-nag';
import { IConstruct } from 'constructs';

import { CodeScanPipeline } from '../constructs/cicd/code-scan-pipeline';
import { SolutionPipeline } from '../constructs/cicd/solution-pipeline';

export interface CicdStackProps {
  stages: Stage[];
  config: ApplicationConfig;
}

export class CicdStack extends Stack {
  constructor(scope: IConstruct, id: string, props: CicdStackProps) {
    super(scope, id, {
      description: 'CICD Resources',
      env: {
        account: props.config.cicdPipelineAwsAccount,
        region: props.config.cicdAwsRegion,
      },
    });

    const branch = props.config.codeCommitBranch || 'mainline';
    // CodeArtifact configuration depends on codeArtifactRepository and codeArtifactDomain
    const codeArtifactRepo =
      props.config.codeArtifactRepository && props.config.codeArtifactDomain
        ? {
            domain: props.config.codeArtifactDomain,
            repository: props.config.codeArtifactRepository,
            region: props.config.codeArtifactRegion ?? Aws.REGION,
            namespace: props.config.codeArtifactNamespace,
            domainOwnerAccount: props.config.codeArtifactAccountId ?? Aws.ACCOUNT_ID,
          }
        : undefined;
    new SolutionPipeline(this, 'Pipeline', {
      branch,
      envName: props.config.envName,
      repositoryName: props.config.codeCommitRepository!,
      solutionName: props.config.solutionName,
      stages: props.stages,
      isDevelopmentEnv: props.config.isDevelopmentEnv,
      namespace: props.config.namespace,
      codeArtifactRepo,
      metricsNamespace: props.config.metricsNamespace,
      metricsAwsAccount: props.config.metricsAwsAccount,
      slackNotifications: props.config.cicdSlackNotifications,
    });

    if (props.config.enableCodeScanPipeline) {
      new CodeScanPipeline(this, 'CodeScanPipeline', {
        branch,
        repositoryName: props.config.codeCommitRepository!,
        namespace: props.config.namespace,
      });
    }

    NagSuppressions.addStackSuppressions(this, [
      {
        id: 'AwsSolutions-S1',
        reason: 'Bucket created by the pipeline artifact',
      },
    ]);
  }
}
