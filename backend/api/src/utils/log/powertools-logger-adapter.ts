/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type { Logger } from '@aws-lambda-powertools/logger';
import type { LoggerService } from '@nestjs/common';
import type { Context } from 'aws-lambda';
import { MaskSensitiveFields } from './mask-sensitive-fields';

/**
 * Adapts the AWS Powertools logger to NestJS
 *
 * @example
 * ```
 * const logger = new PowerToolsLoggerAdapter(new Logger());
 *
 * const app = await NestFactory.create(
 *   ApiHandlerModule,
 *   new ExpressAdapter(expressApp),
 *   { logger }
 * );
 * ```
 */
export class PowerToolsLoggerAdapter implements LoggerService {
  private readonly masker: MaskSensitiveFields;

  constructor(
    private logger: Logger,
    options?: { fieldsToMask?: string[] },
  ) {
    this.masker = new MaskSensitiveFields(options?.fieldsToMask);
  }

  log(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.info(this.masker.maskDeep(message), { context }, ...optionalParams);
  }

  error(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.error(this.masker.maskDeep(message), { context }, ...optionalParams);
  }

  warn(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.warn(this.masker.maskDeep(message), { context }, ...optionalParams);
  }

  debug(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.debug(this.masker.maskDeep(message), { context }, ...optionalParams);
  }

  verbose(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.debug(this.masker.maskDeep(message), { context }, ...optionalParams);
  }

  addContext(context: Context) {
    this.logger.addContext(context);
  }
}
