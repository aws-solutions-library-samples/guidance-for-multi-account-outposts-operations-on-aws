/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  CloudWatchClient,
  ServiceOutputTypes,
} from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/CloudWatchClient.ts';
import { GetMetricDataCommandInput } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/commands/GetMetricDataCommand.ts';
import { GetMetricDataCommand } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/commands/GetMetricDataCommand.ts';

export const retrieveMetricValues = (
  getMetricDataCommandInput: GetMetricDataCommandInput,
): Promise<ServiceOutputTypes> =>
  new CloudWatchClient({ region: 'eu-west-2' }).send(new GetMetricDataCommand(getMetricDataCommandInput));
