/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda';
import { fromUtf8 } from '@aws-sdk/util-utf8-node';
import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ApiConfig } from '../../../config/api-config';

@Injectable()
export class EventsService {
  private readonly eventsLambda: string;
  private readonly lambdaClient: LambdaClient;

  constructor(
    configService: ConfigService<ApiConfig>,
    @Optional()
    @Inject('AWS_LAMBDA_CLIENT')
    lambdaClient: LambdaClient,
  ) {
    this.eventsLambda = configService.getOrThrow('eventsLambda');
    this.lambdaClient = lambdaClient ?? new LambdaClient({});
  }

  async pushInterventionEventForAccount(account: string): Promise<void> {
    await this.lambdaClient.send(
      new InvokeCommand({
        FunctionName: this.eventsLambda,
        Payload: fromUtf8(
          JSON.stringify({
            type: 'threshold-update',
            account,
          }),
        ),
      }),
    );
  }
}
