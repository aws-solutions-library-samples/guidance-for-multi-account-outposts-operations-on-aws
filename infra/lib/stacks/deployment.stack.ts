/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Stack } from 'aws-cdk-lib';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';
import { IConstruct } from 'constructs';

import { SetLambdaEnvironment } from '../constructs/core';

export interface DeploymentStackProps {
  apiHandler: IFunction;
  eventsLambda: IFunction;
  websiteUrl: string;
  apiUrl: string;
  config: ApplicationConfig;
  jwtSecret: Secret;
}

export interface ApiModuleEnvironment {
  APP_WEBSITE_URL: string;
  APP_JWT_SECRET: string;
  APP_API_URL: string;
  APP_SAML_CERT: string;
  APP_SAML_ENTRY_POINT: string;
  APP_SAML_LOGOUT_URL: string;
  APP_NAMESPACE: string;
  APP_OUTPOST_ID: string;
  APP_INSTANCETYPES: string;
  APP_VOLUMETYPES: string;
  APP_TENANTS: string;
  APP_EVENTS_LAMBDA: string;
  APP_DB_PREFIX: string;
  APP_STAGE: string;
  APP_CORS_ALLOW_LIST: string;
  APP_COOKIE_SAME_SITE?: 'strict' | 'lax';
  APP_CSRF_COOKIE_SAME_SITE?: 'strict' | 'lax' | 'none';
  APP_TOKENS_IN_RESPONSE_BODY?: boolean;
}

type ApiHandlerEnvironment = ApiModuleEnvironment;

const localUiUrl = 'http://localhost:3000';

export class DeploymentStack extends Stack {
  constructor(scope: IConstruct, id: string, props: DeploymentStackProps) {
    super(scope, id, {
      description: 'Contains resources that perform cross-stack actions after every deployment (SO9606)',
    });

    const allowedUrls = [props.websiteUrl];

    if (props.config.isDevelopmentEnv) {
      allowedUrls.push(`${localUiUrl}/${props.config.envName}/`);
    }

    props.eventsLambda.grantInvoke(props.apiHandler);

    // Setting API handler Lambda environment here to avoid circular references
    new SetLambdaEnvironment<ApiHandlerEnvironment>(this, 'ApiHandlerEnvironment', {
      function: props.apiHandler,
      environment: {
        APP_WEBSITE_URL: props.websiteUrl,
        APP_STAGE: props.config.envName,
        APP_NAMESPACE: props.config.namespace,
        APP_OUTPOST_ID: props.config.outpostConfig.outpostId,
        APP_INSTANCETYPES: JSON.stringify(props.config.outpostConfig.ec2Types),
        APP_VOLUMETYPES: JSON.stringify(props.config.outpostConfig.volumeTypes),
        APP_TENANTS: JSON.stringify(props.config.tenantAwsAccounts.map((acc) => acc.account)),
        APP_CORS_ALLOW_LIST: JSON.stringify(allowedUrls),
        APP_DB_PREFIX: props.config.namespace,
        APP_JWT_SECRET: props.jwtSecret.secretName,
        APP_API_URL: props.apiUrl,
        APP_SAML_CERT: props.config.samlCert,
        APP_SAML_ENTRY_POINT: props.config.samlEntryPoint,
        APP_SAML_LOGOUT_URL: props.config.samlLogoutUrl,
        APP_EVENTS_LAMBDA: props.eventsLambda.functionName,
      },
    });
  }
}
