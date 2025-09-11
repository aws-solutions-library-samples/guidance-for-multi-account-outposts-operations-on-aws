/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Aws, CfnOutput, Stack } from 'aws-cdk-lib';
import { EndpointType } from 'aws-cdk-lib/aws-apigateway';
import { Function } from 'aws-cdk-lib/aws-lambda';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { IConstruct } from 'constructs';

import { ApiHandlerLambda } from '../constructs/api-handler.lambda';
import { SamlApi } from '../constructs/auth/saml-api';
import { WebHostingApiGateway, WebsiteBucket, WebsiteDeployment } from '../constructs/ui';

export interface ApiStackProps {
  loggingBucket: IBucket;
  config: ApplicationConfig;
}

const solutionRootDir = `${__dirname}/../../../`;

export class ApiStack extends Stack {
  public readonly apiHandler: Function;
  public readonly api: SamlApi;
  public readonly websiteUrl: string;

  get jwtSecret() {
    return this.api.jwtSecret;
  }

  constructor(scope: IConstruct, id: string, props: ApiStackProps) {
    super(scope, id, {
      description: 'Contains the API and core Dynamo DB tables (SO9606)',
    });

    this.apiHandler = new ApiHandlerLambda(this, 'ApiHandler', {});

    this.api = new SamlApi(this, 'SamlApi', {
      apiHandlerLambda: this.apiHandler,
      isDevelopmentEnv: props.config.isDevelopmentEnv,
      namespace: props.config.namespace,
      stageName: props.config.envName,
      endpointType: EndpointType.REGIONAL,
    });

    const websiteBucket = new WebsiteBucket(this, 'WebsiteBucket', {
      loggingBucket: props.loggingBucket,
    });

    /**
     * API Gateway Hosting
     */
    new WebHostingApiGateway(this, 'WebHosting', {
      api: this.api.api,
      websiteBucket,
    });

    this.websiteUrl = this.api.url;

    /** ********************* */

    /**
     * CloudFront Hosting - remove comment if not needed
     *
     * - Replace the "API Gateway Hosting" section above with the commented code below.
     * - Make sure to set `bootstrapGlobalRegion: true` in the application config.
     * - Instantiate the `WafStack` and pass the `webAcl` into this stack (`ApiStack`).
     * - Add `distribution` as a property to the `WebsiteDeployment` below.
     *   This will ensure that the CDN gets invalidated on every deployment.
     */
    // const distribution = new WebHostingCloudFront(this, 'WebHosting', {
    //   loggingBucket: props.loggingBucket,
    //   backendUrl: this.api.api.url,
    //   websiteBucket,
    //   wafArn: props.webAcl.getWafArn(this),
    //   isDevelopmentEnv: props.config.isDevelopmentEnv,
    // });

    // this.websiteUrl = distribution.distributionUrl;
    // const websiteRootPath = '';

    /** ********************* */

    new CfnOutput(this, 'WebUrl', { value: this.websiteUrl });

    new WebsiteDeployment(this, 'AdminUiDeployment', {
      webAssetPath: `${solutionRootDir}/ui/build`,
      websiteBucket,
      websiteSettings: {
        branding: {
          login: {
            title: props.config.solutionFullName,
            subtitle: `${props.config.envName}/${Aws.REGION}/${Aws.ACCOUNT_ID}`,
          },
          main: {
            title: `${props.config.solutionFullName} (${props.config.envName}/${Aws.REGION}/${Aws.ACCOUNT_ID})`,
          },
          page: {
            title: props.config.solutionFullName,
          },
        },
        settings: {
          region: Aws.REGION,
          autoLogoutTimeoutInMinutes: 60,
          autoTokenRefreshInMinutes: 60,
          version: '0.0.1',
          versionDisclaimerHeader:
            'Not for any critical, production, or otherwise important code, data, or other Content.',
          versionDisclaimerContent:
            'This sample code is provided to you as AWS Content under the AWS Customer Agreement, or the relevant written agreement between you and AWS (whichever applies). You should not use this sample code in your production accounts, or on production, or other critical data. You are responsible for testing, securing, and optimizing the sample code as appropriate for production grade use based on your specific quality control practices and standards. AWS may reuse these assets in future engagements, but we will not share your confidential data nor your intellectual property with other customers. Prototyping engagements are offered on a no-fee basis. However, you may incur AWS charges for creating or using AWS chargeable resources, such as running Amazon EC2 instances or using Amazon S3 storage.',
        },
      },
    });
  }
}
