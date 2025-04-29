/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Logger, injectLambdaContext } from '@aws-lambda-powertools/logger';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import middy from '@middy/core';
import type { APIGatewayRequestAuthorizerEvent, APIGatewayRequestAuthorizerHandler } from 'aws-lambda';
import jwt from 'jsonwebtoken';

const logger = new Logger({ serviceName: 'AuthorizerLambda' });

const methodArnRegexp = /^(arn:[\w-]+:[\w-]+:[\w-]+:[\w-]+:[\w-]+)\/([^/]+)\/([^/]+)(.+)$/;

interface ParsedMethodArn {
  arnPrefix: string;
  stageName: string;
  httpMethod: string;
  path: string;
}

const config = loadConfig();

const fieldsToStringify = ['userRoles'];

let jwtSecret: string;

/**
 * The error needs to be thrown exactly like this for the API Gateway
 * to read it as a 401!
 *
 * @private
 */
const newUnauthorizedError = () => new Error('Unauthorized');

async function bootstrap() {
  const secretsManager = new SecretsManagerClient({});
  const jwtSecretApiResponse = await secretsManager.send(
    new GetSecretValueCommand({
      SecretId: config.jwtSecretName,
    }),
  );

  jwtSecret = jwtSecretApiResponse.SecretString!;
}

const bootstrapPromise = bootstrap();

/**
 * The main entry point to this lambda
 *
 * @private
 */
const lambdaHandler: APIGatewayRequestAuthorizerHandler = async (event) => {
  const methodArn = parseMethodArn(event.methodArn);
  if (!methodArn) {
    throw new Error(`invalid method arn: ${event.methodArn}`);
  }

  const token = getToken(event);

  if (!token) {
    throw newUnauthorizedError();
  }

  await bootstrapPromise;

  let decodedToken;
  try {
    decodedToken = jwt.verify(token, jwtSecret) as jwt.JwtPayload;
  } catch (e) {
    logger.error('Error while decoding token', e as Error);
    throw newUnauthorizedError();
  }

  const context = sanitizeResponseContext(decodedToken);

  return {
    principalId: decodedToken.sub!,
    policyDocument: buildRestApiPolicy(methodArn),
    context,
  };
};

export const handler = middy(lambdaHandler).use(injectLambdaContext(logger, { clearState: true }));

/**
 * Load config from process environment.
 *
 * We're not using `class-validator` here because it adds 1MB
 * to the package size.
 *
 * @private
 */
function loadConfig() {
  const isString = (s?: string) => {
    if (!s) {
      throw new Error('Invalid configuration!');
    }
    return s;
  };

  return {
    jwtSecretName: isString(process.env.APP_JWT_SECRET),
  };
}

/**
 * Load token from the `token` cookie
 *
 * @example
 * event = {
 *   headers: {
 *     Cookie:  'hello=otherCookie; token=eyAbcdefghi'
 *   }
 * }
 *
 * @private
 */
const getToken = (event: APIGatewayRequestAuthorizerEvent) =>
  // browser sends `Cookie` header capitalized (applicable for local development), but API Gateway has it lower-cased
  ((event.headers?.Cookie || event.headers?.cookie) ?? '')
    .split(';')
    .map((cookie) => cookie.trim())
    .filter((cookie) => !!cookie)
    .map((cookie) => cookie.split('='))
    .find((cookie) => cookie[0] === 'token')?.[1];

/**
 * Parses a method arn as provided by API GW
 *
 * @private
 */
function parseMethodArn(s: string): ParsedMethodArn | undefined {
  const matched = methodArnRegexp.exec(s);
  if (!matched) {
    return undefined;
  }
  const [, arnPrefix, stageName, httpMethod, path] = matched;
  return {
    arnPrefix,
    stageName,
    httpMethod,
    path,
  };
}

/**
 * Assembles a method arn from its parts
 *
 * @private
 */
const stringifyMethodArn = ({ arnPrefix, stageName = '*', httpMethod = '*', path = '/*' }: ParsedMethodArn) =>
  `${arnPrefix}/${stageName}/${httpMethod}${path}`;

/**
 * Build an appropriate IAM policy to return from the authorizer back to the gateway
 *
 * @private
 */
const buildRestApiPolicy = ({ arnPrefix, stageName }: ParsedMethodArn) => ({
  Version: '2012-10-17',
  Statement: [
    {
      Effect: 'Allow',
      Action: 'execute-api:Invoke',
      Resource: stringifyMethodArn({
        arnPrefix,
        stageName,
        httpMethod: '*',
        path: '/*',
      }),
    },
  ],
});

/**
 * Filter all non-simple values from the token so it can go into the context object
 *
 * @private
 */
const sanitizeResponseContext = (context: object) =>
  Object.entries(context).reduce((acc, [key, value]) => {
    let val;
    if (fieldsToStringify.includes(key)) {
      val = JSON.stringify(value);
    } else if (['string', 'boolean', 'number'].includes(typeof value)) {
      val = value;
    }

    if (val) {
      return { ...acc, [key]: val };
    }
    return acc;
  }, {});
