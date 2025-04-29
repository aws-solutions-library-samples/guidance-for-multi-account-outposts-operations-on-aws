/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  CloudWatchClient,
  GetMetricDataCommand,
  GetMetricDataCommandInput,
  GetMetricDataCommandOutput,
} from '@aws-sdk/client-cloudwatch';

const cloudwatchClient = new CloudWatchClient({});
export const retrieveMetricValues = (
  getMetricDataCommandInput: GetMetricDataCommandInput,
): Promise<GetMetricDataCommandOutput> => cloudwatchClient.send(new GetMetricDataCommand(getMetricDataCommandInput));
