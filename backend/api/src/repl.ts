/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * This is the entry point for NestJS REPL
 *
 * @see https://docs.nestjs.com/recipes/repl
 */
import { repl } from '@nestjs/core';

import { ApiHandlerModule } from './api-handler.module';

async function bootstrap() {
  await repl(ApiHandlerModule);
}

bootstrap();
