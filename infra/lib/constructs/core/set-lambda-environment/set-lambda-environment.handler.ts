/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { injectLambdaContext, Logger } from '@aws-lambda-powertools/logger';
import {
  GetFunctionConfigurationCommand,
  LambdaClient,
  UpdateFunctionConfigurationCommand,
} from '@aws-sdk/client-lambda';
import middy from '@middy/core';
import type { CloudFormationCustomResourceEvent } from 'aws-lambda';

import type { SetLambdaEnvironmentHandlerProps } from './set-lambda-environment-props';

const logger = new Logger({ serviceName: 'SetLambdaEnvironment' });

const lambdaClient = new LambdaClient({});

const lambdaHandler = async (event: CloudFormationCustomResourceEvent) => {
  const props = event.ResourceProperties as unknown as SetLambdaEnvironmentHandlerProps;

  switch (event.RequestType) {
    case 'Create':
    case 'Update':
      await setApiHandlerEnvironment(props);
      break;
    default:
      // NOOP
      break;
  }
};

export const handler: unknown = middy(lambdaHandler).use(injectLambdaContext(logger, { clearState: true }));

async function setApiHandlerEnvironment(props: SetLambdaEnvironmentHandlerProps) {
  let existingEnvironment: Record<string, string> = {};
  if (props.keepExisting === 'on') {
    const currentConfig = await lambdaClient.send(
      new GetFunctionConfigurationCommand({
        FunctionName: props.functionName,
      }),
    );
    existingEnvironment = currentConfig.Environment?.Variables ?? {};
  }

  await lambdaClient.send(
    new UpdateFunctionConfigurationCommand({
      FunctionName: props.functionName,
      Environment: {
        Variables: {
          ...existingEnvironment,
          ...props.environment,
        },
      },
    }),
  );
}
