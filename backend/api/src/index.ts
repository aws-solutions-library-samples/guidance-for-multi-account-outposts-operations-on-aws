/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * This is the entry point for Lambda
 */
import { Logger } from '@aws-lambda-powertools/logger';
import serverlessExpress from '@codegenie/serverless-express';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import type { APIGatewayProxyEvent, APIGatewayProxyHandler } from 'aws-lambda';
import cookieParser from 'cookie-parser';
import express from 'express';

import { ApiHandlerModule } from './api-handler.module';
import { ApiConfig } from './config/api-config';
import { loadEnvConfig } from './config/util/load-env-config';
import { AuthZGuard } from './features/auth/authz.guard';
import { CommonResponseHeadersInterceptor } from './middlewares/common-response-headers.interceptor';
import { ExceptionsFilter } from './middlewares/exceptions.filter';
import { defaultValidationPipe } from './utils/default-validation-pipe';
import { PowerToolsLoggerAdapter } from './utils/log/powertools-logger-adapter';

const config = loadEnvConfig(ApiConfig);

const logger = new PowerToolsLoggerAdapter(
  new Logger({
    logLevel: 'DEBUG',
    serviceName: 'API Handler',
  }),
);

async function bootstrap() {
  const expressApp = express();

  // Prevent x-powered-by: Express being returned since attackers can use this for fingerprinting
  expressApp.disable('x-powered-by');

   // Mitigate body-parser DoS vulnerability by disabling URL encoding

  expressApp.use(express.urlencoded({ extended: false, limit: '1mb', parameterLimit: 100 }));
  expressApp.use(express.json({ limit: '1mb' }));

  const app = await NestFactory.create(ApiHandlerModule, new ExpressAdapter(expressApp), { logger });

  app
    .useGlobalInterceptors(new CommonResponseHeadersInterceptor())
    .useGlobalFilters(new ExceptionsFilter(logger))
    .useGlobalPipes(defaultValidationPipe)
    .use(cookieParser());

  AuthZGuard.install(app);

  // Only enable CORS if there is at least one allowed client
  const corsAllowList: string[] = JSON.parse(config.corsAllowList);
  if (corsAllowList.length) {
    app.enableCors({
      origin: corsAllowList.map(removeTrailingSlash),
      credentials: true,
    });
  }

  await app.init();

  return serverlessExpress({ app: expressApp });
}

const serverPromise = bootstrap();

export const handler: APIGatewayProxyHandler = async (event, context, callback) => {
  logger.addContext(context);

  /**
   * The CodeGenie Serverless proxy inconsistently calculates routes from an API GW proxy.
   * The prefix before a proxy is ignored, for example `/api/{proxy+}`
   * resolves `/api/hello` to `/hello`, while non-proxied routes are resolved verbatim.
   * Removing the api prefix on all incoming paths fixes this but it's good to be aware of the issue.
   *
   * Controllers in backend code must not have an `/api` prefix.
   *
   * @see https://github.com/codegenieapp/serverless-express/issues/400
   */
  const nextEvent: APIGatewayProxyEvent = {
    ...event,
    path: event.path.replace(/^\/api/, ''),
  };

  const server = await serverPromise;
  return server(nextEvent, context, callback);
};

function removeTrailingSlash(item: string): string {
  if (!item.endsWith('/')) {
    return item;
  }

  return item.slice(0, -1);
}
