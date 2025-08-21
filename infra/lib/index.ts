/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import 'reflect-metadata';
import 'regenerator-runtime';

import { getStageConfig } from '@amzn/ee-config';
import { AwsPrototypingChecks } from '@aws/pdk/pdk-nag';
import { App, Aspects, Stage, Tags } from 'aws-cdk-lib';
import { AwsSolutionsChecks } from 'cdk-nag';

import { CoreInfraLint } from './linting/core-infra-lint';
import { AlertStack } from './stacks/alert.stack';
import { ApiStack } from './stacks/api.stack';
import { CicdStack } from './stacks/cicd.stack';
import { CoreStack } from './stacks/core.stack';
import { DashboardsStack } from './stacks/dashboards.stack';
import { DeploymentStack } from './stacks/deployment.stack';
import { EmulationStack } from './stacks/emulation.stack';
import { EventsStack } from './stacks/events.stack';
import { InterventionStack } from './stacks/intervention.stack';
import { OutpostAlarmsStack } from './stacks/outpost-alarms.stack';
import { TenantMetricsStack } from './stacks/tenant-metrics.stack';

const config = getStageConfig();

// Root App object
const app = new App();

/**
 * Note: If the infrastructure relies on lookups (like `Vpc.fromLookup()`)
 * the account MUST be specified here!
 *
 * @see https://docs.aws.amazon.com/cdk/v2/guide/environments.html for details
 */
const mainStage = new Stage(app, config.namespace, { env: { region: config.awsRegion, account: config.awsAccount } });

/**
 * Solution identification tags
 */
Tags.of(mainStage).add('SolutionId', 'SO9606');
Tags.of(mainStage).add('SolutionName', 'Multi Account Outposts Operations on AWS');

/**
 * Infrastructure linting
 *
 * Additional linting packs like HIPAA can be added here as required
 *
 * @see https://github.com/cdklabs/cdk-nag
 */
Aspects.of(mainStage).add(new CoreInfraLint());
Aspects.of(mainStage).add(new AwsSolutionsChecks({ verbose: true }));
Aspects.of(mainStage).add(new AwsPrototypingChecks({ verbose: true }));

/**
 * Add more stages for multiple deployments
 */
const stages = [mainStage];

/**
 * Construction of all solution stacks
 *
 * Add your stacks here
 */
function createStageInfrastructure(stage: Stage) {
  const { interventionTopic, interventionKey, interventionLambda } = new InterventionStack(stage, 'intervention', {
    config,
  });
  const { eventBus, eventsLambda } = new EventsStack(stage, 'events', { config, interventionTopic, interventionKey });

  // deploy tenant stacks
  const tenantStacks: TenantMetricsStack[] = [];
  for (const tenant of config.tenantAwsAccounts) {
    tenantStacks.push(
      new TenantMetricsStack(stage, `tenant-${tenant.account}`, {
        config,
        tenantAccount: tenant.account,
        eventBus,
        interventionLambda,
      }),
    );
  }

  const { loggingBucket } = new CoreStack(stage, 'core', { config });

  const { apiHandler, websiteUrl, jwtSecret, api } = new ApiStack(stage, 'api', {
    loggingBucket,
    config,
  });

  new DashboardsStack(stage, 'dashboards', { config });

  if (config.installOutpostEmulator) {
    new EmulationStack(stage, 'emulation', { config });
  }

  const outpostMetricsStack = new OutpostAlarmsStack(stage, 'outpost-alarms', { config });

  new AlertStack(stage, 'alerts', {
    config,
    metrics: tenantStacks.map((ts) => ts.testMetric),
    interventionTopic,
    interventionKey,
    hardLimitAlarms: outpostMetricsStack.hardLimitAlarms,
    softLimitAlarms: outpostMetricsStack.softLimitAlarms,
  });

  new DeploymentStack(stage, 'deployment', {
    apiHandler,
    eventsLambda,
    config,
    websiteUrl,
    apiUrl: api.url,
    jwtSecret,
  });
}

stages.forEach(createStageInfrastructure);

/**
 * CICD
 */
if (config.cicdPipelineAwsAccount) {
  const cicdStack = new CicdStack(app, `${config.namespace}-cicd`, {
    stages,
    config,
  });
  Aspects.of(cicdStack).add(new AwsSolutionsChecks());
}

/**
 * Run CDK synth to generate the CloudFormation template
 */
app.synth();
