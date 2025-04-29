/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Controller, Get, Req } from '@nestjs/common';

import { Public } from '../auth/public.decorator';
import { RequestWithCsrf } from './request-with-csrf';

@Controller('/csrf')
export class CsrfController {
  @Get()
  @Public()
  getCsrf(@Req() request: RequestWithCsrf) {
    return { csrfToken: request.csrfToken() };
  }
}
