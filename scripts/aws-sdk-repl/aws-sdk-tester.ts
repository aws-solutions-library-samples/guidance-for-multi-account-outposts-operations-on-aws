/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
#!/usr/bin/env -S deno run --allow-net --allow-read --allow-env --unstable --allow-sys --allow-run
import { awsSdkFunction } from './aws-sdk-function.ts';

await awsSdkFunction();
