/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  AwsIntegration,
  CfnRestApi,
  ContentHandling,
  IntegrationResponse,
  MethodResponse,
  Model,
  PassthroughBehavior,
  RestApi,
} from 'aws-cdk-lib/aws-apigateway';
import { Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { NagSuppressions } from 'cdk-nag';
import { Construct, IConstruct } from 'constructs';
import * as path from 'path';

export interface WebHostingApiGatewayProps {
  /**
   * The bucket that holds the static website assets
   */
  websiteBucket: IBucket;

  /**
   * The prefix in the website bucket where the assets can be found.
   * This is useful when you want to deploy multiple websites to a single bucket.
   *
   * @default '/'
   */
  websiteBucketPrefix?: string;

  /**
   * The API Gateway REST API that will host the website
   */
  api: RestApi;

  /**
   * The URL prefix where the website will be reachable.
   *
   * @default '/'
   */
  apiPrefix?: string;

  /**
   * Content Security Policy `connect-src`.
   *
   * Any string you pass here will be added to the `connect-src`
   * part of the `Content-Security-Policy` header.
   */
  otherConnectSrc?: string;

  /**
   * Content Security Policy `img-src`.
   *
   * Any string you pass here will be added to the `img-src`
   * part of the `Content-Security-Policy` header.
   */
  otherImageSrc?: string;

  /**
   * Content Security Policy `frame-src`.
   *
   * Any string you pass here will be added to the `frame-src`
   * part of the `Content-Security-Policy` header.
   */
  otherFrameSrc?: string;

  /**
   * Content Security Policy `script-src`.
   *
   * Any string you pass here will be added to the `script-src`
   * part of the `Content-Security-Policy` header.
   */
  otherScriptSrc?: string;
}

/**
 * Hosts a website on API Gateway
 */
export class WebHostingApiGateway extends Construct {
  constructor(scope: IConstruct, id: string, props: WebHostingApiGatewayProps) {
    super(scope, id);

    const apiResource = props.apiPrefix ? props.api.root.addResource(props.apiPrefix) : props.api.root;

    const integrationRole = new Role(this, 'RoleWebsiteApiGatewayS3Integration', {
      assumedBy: new ServicePrincipal('apigateway.amazonaws.com'),
    });

    props.websiteBucket.grantRead(integrationRole);

    const integrationResponses: IntegrationResponse[] = [
      {
        statusCode: '200',
        responseParameters: {
          'method.response.header.Content-Type': 'integration.response.header.Content-Type',
          'method.response.header.Content-Length': 'integration.response.header.Content-Length',
          'method.response.header.Date': 'integration.response.header.Date',
          'method.response.header.Content-Security-Policy': `'${this.createCSPHeaders(
            props.otherConnectSrc,
            props.otherImageSrc,
            props.otherFrameSrc,
            props.otherScriptSrc,
          )}'`,
          'method.response.header.X-Frame-Options': "'DENY'",
          'method.response.header.X-Content-Type-Options': "'nosniff'",
          'method.response.header.Strict-Transport-Security': "'max-age=47304000; includeSubDomains'",
          'method.response.header.Cache-Control': "'no-store, no-cache'",
        },
      },
      {
        statusCode: '403',
        responseTemplates: {
          'application/json': JSON.stringify({
            message: 'Page not found',
          }),
        },
      },
      {
        statusCode: '404',
        responseTemplates: {
          'application/json': JSON.stringify({
            message: 'Page not found',
          }),
        },
      },
    ];

    const webRootIntegration = new AwsIntegration({
      service: 's3',
      integrationHttpMethod: 'GET',
      path: path.join(props.websiteBucket.bucketName, props.websiteBucketPrefix ?? '', 'index.html'),
      options: {
        credentialsRole: integrationRole,
        requestParameters: {
          'integration.request.header.Accept': 'method.request.header.Accept',
          'integration.request.header.Content-Type': 'method.request.header.Content-Type',
        },
        contentHandling: ContentHandling.CONVERT_TO_TEXT,
        passthroughBehavior: PassthroughBehavior.WHEN_NO_TEMPLATES,
        integrationResponses,
      },
    });

    const methodResponses: MethodResponse[] = [
      {
        statusCode: '200',
        responseModels: { 'application/json': Model.EMPTY_MODEL },
        responseParameters: {
          'method.response.header.Content-Type': true,
          'method.response.header.Content-Length': true,
          'method.response.header.Date': true,
          'method.response.header.Content-Security-Policy': true,
          'method.response.header.X-Content-Type-Options': true,
          'method.response.header.X-Frame-Options': true,
          'method.response.header.X-XSS-Protection': true,
          'method.response.header.Strict-Transport-Security': true,
          'method.response.header.Cache-Control': true,
        },
      },
    ];

    const publicMethods: IConstruct[] = [];

    publicMethods.push(
      apiResource.addMethod('GET', webRootIntegration, {
        requestParameters: {
          'method.request.header.Accept': true,
          'method.request.header.Content-Type': true,
        },
        methodResponses,
      }),
    );

    const websiteApiResource = apiResource.addProxy({
      anyMethod: false,
    });

    const webIntegration = new AwsIntegration({
      service: 's3',
      integrationHttpMethod: 'GET',
      path: path.join(props.websiteBucket.bucketName, props.websiteBucketPrefix ?? '', '{proxy}'),
      options: {
        credentialsRole: integrationRole,
        requestParameters: {
          'integration.request.path.proxy': 'method.request.path.proxy',
          'integration.request.header.Accept': 'method.request.header.Accept',
          'integration.request.header.Content-Type': 'method.request.header.Content-Type',
        },
        contentHandling: ContentHandling.CONVERT_TO_TEXT,
        passthroughBehavior: PassthroughBehavior.WHEN_NO_TEMPLATES,
        requestTemplates: {
          // If the requested path doesn't contain a period (i.e., it does not have an
          // extension), assume routing is handled by the React app and return index.html.
          'application/json': `
            #if(!$input.params('proxy').contains('.'))
              #set($context.requestOverride.path.proxy = 'index.html')
            #end
          `,
        },
        integrationResponses,
      },
    });
    publicMethods.push(
      websiteApiResource.addMethod('GET', webIntegration, {
        requestParameters: {
          'method.request.path.proxy': true,
          'method.request.header.Accept': true,
          'method.request.header.Content-Type': true,
        },
        methodResponses,
      }),
    );

    for (const method of publicMethods) {
      NagSuppressions.addResourceSuppressions(method, [
        {
          id: 'AwsSolutions-APIG4',
          reason: 'This is a public method that delivers a static website.',
        },
        {
          id: 'AwsSolutions-COG4',
          reason: 'This is a public method that delivers a static website.',
        },
      ]);
    }

    // The L2 construct does not allow to amend the Binary Media types
    // Need to use the L1 escape hatch
    const cfnApi = props.api.node.defaultChild as CfnRestApi;
    cfnApi.binaryMediaTypes = ['image/png', 'image/gif', 'image/x-icon', 'image/webp', '*/*'];

    NagSuppressions.addResourceSuppressions(
      integrationRole,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'The S3 integration role needs access to the hosting bucket',
          appliesTo: [
            'Action::s3:GetObject*',
            'Action::s3:GetBucket*',
            'Action::s3:List*',
            { regex: `/Resource::<(.*)${props.websiteBucket.node.id}(.*).Arn>\\/\\*/g` },
          ],
        },
      ],
      true,
    );
  }

  private createCSPHeaders(
    otherConnectSrc?: string,
    otherImageSrc?: string,
    otherFrameSrc?: string,
    otherScriptSrc?: string,
  ): string {
    const cspRules = [
      `default-src 'self' *.amazonaws.com`,
      `connect-src *.amazonaws.com ${otherConnectSrc ?? ''}`,
      `img-src 'self' *.amazonaws.com ${otherImageSrc ?? ''} data:`,
      `script-src 'self' *.amazonaws.com ${otherScriptSrc ?? ''} blob:`, // 'unsafe-eval' and 'unsafe-inline' are not needed for react with chunk inlining disabled
      `style-src 'self' 'unsafe-inline'`, // Styles are still inlined by react. TODO: Look into hashing or nonceing solutions
      `frame-src 'self' ${otherFrameSrc ?? ''} blob:`,
      `font-src 'self' data:`,
      `frame-ancestors 'none'`,
    ];

    return cspRules.join('; ');
  }
}
