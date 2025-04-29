/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Stack } from 'aws-cdk-lib';
import { IConstruct } from 'constructs';
import { WebAcl, WebAclMode } from '../constructs/core';

export interface WafStackProps {
  config: ApplicationConfig;
}

/**
 * This stack hosts a CloudFront-scoped Web Application Firewall
 * and is only needed if CloudFront hosting is enabled.
 */
export class WafStack extends Stack {
  readonly webAcl: WebAcl;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(scope: IConstruct, id: string, props: WafStackProps) {
    super(scope, id, {
      description: 'Contains a Web Application Firewall',
      env: {
        region: 'us-east-1',
      },
    });

    this.webAcl = new WebAcl(this, 'CloudFrontWebAcl', {
      mode: WebAclMode.Cloudfront,
    });
  }
}
