/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { httpApiGet } from '../../../helpers/ApiHelpers';
import { HelloMessage } from '../types/HelloInterface';

export function getHelloMessages(): Promise<HelloMessage[]> {
  return httpApiGet('api/hello');
}
