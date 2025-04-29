/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Lambda, paginateListFunctions } from '@aws-sdk/client-lambda';

export async function discoverFunction(lambda: Lambda, name: string) {
  for await (const page of paginateListFunctions({ client: lambda }, {})) {
    for (const fn of page.Functions!) {
      if (fn.FunctionName?.includes(name)) {
        return fn;
      }
    }
  }
  throw new Error(`Function containing [${name}] not found.`);
}
