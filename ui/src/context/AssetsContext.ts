/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useApplicationContext } from './ApplicationContext';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useAssets(): Record<string, any> {
  const ctx = useApplicationContext();
  return ctx.assets;
}
