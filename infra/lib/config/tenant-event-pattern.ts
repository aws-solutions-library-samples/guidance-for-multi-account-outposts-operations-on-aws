/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { EventPattern } from 'aws-cdk-lib/aws-events';

export const tenantEventPattern: EventPattern = {
  source: ['aws.ec2', 'aws.s3'],
};
