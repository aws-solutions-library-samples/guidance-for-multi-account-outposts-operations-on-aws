/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Annotations, CfnOutput, Duration, Names, RemovalPolicy, Stack } from 'aws-cdk-lib';
import {
  AccessLogField,
  AccessLogFormat,
  AuthorizationType,
  EndpointType,
  IdentitySource,
  LambdaRestApi,
  LambdaRestApiProps,
  LogGroupLogDestination,
  MethodLoggingLevel,
  RequestAuthorizer,
  Resource,
  ResponseType,
} from 'aws-cdk-lib/aws-apigateway';
import { Architecture, Function, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';
import { NagSuppressions } from 'cdk-nag';
import { Construct, IConstruct } from 'constructs';

import { InterfaceVpcEndpoint } from 'aws-cdk-lib/aws-ec2';
import { AnyPrincipal, Effect, PolicyDocument, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { LogGroup } from 'aws-cdk-lib/aws-logs';
import { WebAcl, WebAclMode } from '../core';
import { AuthorizerLambda } from './authorizer/authorizer.lambda';

export interface ApiProps {
  /**
   * The monolithic Lambda function that is used as the API handler
   */
  apiHandlerLambda: Function;

  /**
   * The endpoint type of the API or its custom domain name.
   *
   * @default EndpointType.EDGE
   */
  endpointType?: EndpointType;

  /**
   * The VPC that the API Gateway will be installed into.
   *
   * Only used for `endpointType: EndpointType.PRIVATE`
   */
  vpcEndpointId?: string;

  /**
   * If provided, will be used for named resources.
   *
   * @default A unique name will be generated from the CDK construct path
   */
  namespace?: string;

  /**
   * The name of the stage, which API Gateway uses as the first path segment
   * in the invoked Uniform Resource Identifier (URI).
   *
   * @default - "prod"
   */
  stageName?: string;

  /**
   * Applies more relaxed security settings for a development environment
   *
   * @default false
   */
  isDevelopmentEnv?: boolean;
}

type Writable<T> = { -readonly [P in keyof T]: T[P] };

/**
 * A API Gateway that uses SAML for Authentication
 */
export class SamlApi extends Construct {
  public readonly api!: LambdaRestApi;
  public get url(): string {
    return this.api.url;
  }

  public get arn(): string {
    return Stack.of(this).formatArn({
      service: 'apigateway',
      resource: `/restapis/${this.api.restApiId}/stages/${this.api.deploymentStage.stageName}`,
    });
  }

  public readonly jwtSecret!: Secret;

  private readonly requestAuthorizer!: RequestAuthorizer;

  constructor(scope: IConstruct, id: string, props: ApiProps) {
    super(scope, id);

    const propsWithDefaults = {
      namespace: Names.uniqueId(this),
      lambdaArchitecture: Architecture.X86_64,
      runtime: Runtime.NODEJS_20_X,
      ...props,
    };

    const logGroup = new LogGroup(this, 'ApiLogGroup');
    const restApiProps: Writable<LambdaRestApiProps> = {
      restApiName: `${propsWithDefaults.namespace}-api`,
      handler: props.apiHandlerLambda,
      proxy: false,

      deployOptions: {
        stageName: propsWithDefaults.stageName,
        loggingLevel: MethodLoggingLevel.INFO,
        accessLogDestination: new LogGroupLogDestination(logGroup),
        accessLogFormat: this.getAccessLogFormat(propsWithDefaults.namespace),
      },
    };

    if (props.endpointType === EndpointType.PRIVATE) {
      // The API GW need to be deployed with private VPC endpoint
      // Make sure VPC is specified
      if (!props.vpcEndpointId) {
        Annotations.of(this).addError(
          `Missing VPC configuration. When deploying private API Gateway (when endpointType = 'PRIVATE') "vpcId" and "vpcApiGatewayEndpoint" must be specified.`,
        );
        return;
      }

      // Look up the vpc endpoint
      const apiGwVpcEndpoint = InterfaceVpcEndpoint.fromInterfaceVpcEndpointAttributes(this, 'ApiGwVpcEndpoint', {
        port: 443,
        vpcEndpointId: props.vpcEndpointId,
      });

      // Attach the VPC Endpoint to the API
      // Specify endpointConfiguration when the endpointType is PRIVATE or REGIONAL
      // No need to specify endpointConfiguration when endpointType is EDGE since that's the default
      restApiProps.endpointConfiguration = {
        types: [EndpointType.PRIVATE],
        vpcEndpoints: [apiGwVpcEndpoint],
      };

      // Only allow calls to the API via the VPC Endpoint
      restApiProps.policy = new PolicyDocument({
        statements: [
          new PolicyStatement({
            principals: [new AnyPrincipal()],
            actions: ['execute-api:Invoke'],
            resources: ['execute-api:/*'],
            effect: Effect.DENY,
            conditions: {
              StringNotEquals: {
                'aws:SourceVpce': apiGwVpcEndpoint.vpcEndpointId,
              },
            },
          }),
          new PolicyStatement({
            principals: [new AnyPrincipal()],
            actions: ['execute-api:Invoke'],
            resources: ['execute-api:/*'],
            effect: Effect.ALLOW,
          }),
        ],
      });
    }

    // Specify endpointConfiguration when the endpointType is PRIVATE or REGIONAL
    // No need to specify endpointConfiguration when endpointType is EDGE since that's the default
    if (props.endpointType === EndpointType.REGIONAL) {
      restApiProps.endpointConfiguration = {
        types: [EndpointType.REGIONAL],
      };
    }

    this.api = new LambdaRestApi(this, `Api`, restApiProps);

    this.jwtSecret = new Secret(this, 'JwtSecret', {
      secretName: `/${props.namespace}/api-jwt-secret`,
      generateSecretString: {
        passwordLength: 1024,
      },
      removalPolicy: RemovalPolicy.DESTROY,
    });

    NagSuppressions.addResourceSuppressions(this.jwtSecret, [
      { id: 'AwsSolutions-SMG4', reason: 'TODO: add secret rotation' },
    ]);

    const authLambda = new AuthorizerLambda(this, { jwtSecret: this.jwtSecret });

    this.requestAuthorizer = new RequestAuthorizer(this, 'RequestAuthorizer', {
      handler: authLambda,
      identitySources: [IdentitySource.header('Cookie')],
      resultsCacheTtl: Duration.minutes(5),
    });

    this.jwtSecret.grantRead(props.apiHandlerLambda);

    this.defineMethods();

    NagSuppressions.addResourceSuppressions(this.api, [
      {
        id: 'AwsSolutions-COG4',
        reason: 'This API has custom authorizer requirements',
      },
      {
        id: 'AwsSolutions-APIG2',
        reason: 'Request validation is handled by the main api handler lambda',
      },
    ]);

    NagSuppressions.addResourceSuppressionsByPath(Stack.of(this), `${this.node.path}/Api/CloudWatchRole`, [
      {
        id: 'AwsSolutions-IAM4',
        reason: 'Uses the managed role AmazonAPIGatewayPushToCloudWatchLogs to push logs to CloudWatch',
      },
    ]);

    const webAcl = new WebAcl(this, 'ApiWebAcl', {
      mode: WebAclMode.Regional,
    });

    webAcl.associateRestApi(this.api);

    new CfnOutput(Stack.of(this), `ApiUrl`, {
      value: this.api.url,
    });
  }

  private defineMethods(): void {
    const addPrivateMethod = (resource: Resource, ...httpMethods: string[]) => {
      for (const httpMethod of httpMethods) {
        const method = resource.addMethod(httpMethod, undefined, {
          authorizer: this.requestAuthorizer,
          authorizationType: AuthorizationType.CUSTOM,
        });

        NagSuppressions.addResourceSuppressions(method, [
          {
            id: 'AwsSolutions-COG4',
            reason: 'This method is configured with a custom authorizer',
          },
        ]);
      }
    };

    const addPublicMethod = (resource: Resource, httpMethod: string) => {
      const method = resource.addMethod(httpMethod);

      NagSuppressions.addResourceSuppressions(method, [
        {
          id: 'AwsSolutions-COG4',
          reason: 'This method is designed to be without Authentication',
        },
        {
          id: 'AwsSolutions-APIG4',
          reason: 'This method is designed to be without Authentication',
        },
      ]);
    };

    // api
    const apiRes = this.api.root.addResource('api');

    // api/{proxy+}
    const apiProxy = apiRes.addProxy({ anyMethod: false });

    addPrivateMethod(apiProxy, 'GET', 'POST', 'PUT', 'DELETE');

    // This method enables CORS for all endpoints.
    // The actual CORS response is compiled in the API By NestJS
    addPublicMethod(apiProxy, 'OPTIONS');

    const auth = apiRes.addResource('auth');

    // POST /api/auth/authorize
    addPublicMethod(auth.addResource('authorize'), 'POST');

    // GET /api/auth/status
    addPrivateMethod(auth.addResource('status'), 'GET');

    // POST /api/auth/token
    addPublicMethod(auth.addResource('token'), 'POST');

    // POST /api/auth/refresh
    addPublicMethod(auth.addResource('refresh'), 'POST');

    // POST /api/auth/logout
    addPublicMethod(auth.addResource('logout'), 'POST');

    const saml = auth.addResource('saml');

    // api/auth/saml/metadata
    addPublicMethod(saml.addResource('metadata'), 'GET');

    // api/auth/saml/login
    addPublicMethod(saml.addResource('login'), 'GET');

    // api/auth/saml/ac
    addPublicMethod(saml.addResource('ac'), 'POST');

    /* 
       This sets the correct response headers when the Authorizer Lambda rejects the call.
       If this is not configured, a cross origin consumer would be blocked
       from receiving the 401 response.
     */
    this.api.addGatewayResponse('UnauthorizedResponse', {
      type: ResponseType.UNAUTHORIZED,
      statusCode: '401',
      responseHeaders: {
        'Access-Control-Allow-Origin': 'method.request.header.Origin',
        'Access-Control-Allow-Credentials': "'true'",
      },
    });
  }

  /**
   * Function returns the access-log-format for the API Gateway.
   * This enables API Gateway to publish API level logs in JSON format,
   * which can be used to build CloudWatch widgets & dashboard.
   */
  private getAccessLogFormat = (namespace: string) =>
    AccessLogFormat.custom(
      JSON.stringify({
        _aws: {
          CloudWatchMetrics: [
            {
              Dimensions: [['ApiName', 'Stage', 'Method']],
              Metrics: [
                { Name: 'count', Unit: 'Count' },
                {
                  Name: 'latency',
                  Unit: 'Milliseconds',
                },
                {
                  Name: 'integrationLatency',
                  Unit: 'Milliseconds',
                },
                { Name: `status_${AccessLogField.contextStatus()}`, Unit: 'Count' },
              ],
              Namespace: namespace,
            },
          ],
          Timestamp: AccessLogField.contextRequestTimeEpoch(),
        },
        ApiName: AccessLogField.contextPath(),
        Stage: AccessLogField.contextStage(),
        count: 1,
        latency: AccessLogField.contextResponseLatency(),
        integrationLatency: AccessLogField.contextIntegrationLatency(),
        Method: AccessLogField.contextHttpMethod(),
        ApiId: AccessLogField.contextApiId(),
        RequestId: AccessLogField.contextRequestId(),
        ExtendedRequestId: AccessLogField.contextExtendedRequestId(),
        [`status_${AccessLogField.contextStatus()}`]: 1,
      }),
    );
}
