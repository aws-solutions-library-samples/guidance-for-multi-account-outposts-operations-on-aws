/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * This is the entry point for local debugging
 */
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';

import { ApiHandlerModule } from './api-handler.module';
import { AuthZGuard } from './features/auth/authz.guard';
import { defaultValidationPipe } from './utils/default-validation-pipe';

const port = 4000;
const stage = process.env.APP_STAGE!;
const corsAllowList: string[] = ['http://localhost:3000']; // allow access to the local ui

async function bootstrap() {
  const app = await NestFactory.create(ApiHandlerModule);

  app.useGlobalPipes(defaultValidationPipe).setGlobalPrefix(`${stage}/api`).use(cookieParser()).enableCors({
    origin: corsAllowList,
    credentials: true,
  });

  AuthZGuard.install(app);

  SwaggerModule.setup(
    'api',
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle('Hello World').setDescription('API').setVersion('1.0').build(),
    ),
  );

  await app.listen(port);

  // biome-ignore lint/nursery/noConsole:
  console.info(`\nThe API is now listening on http://localhost:${port}/${stage}\n`);
}

bootstrap();
