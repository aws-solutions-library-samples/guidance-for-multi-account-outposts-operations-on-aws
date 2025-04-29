/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { UserData } from '../features/users/types/UserInterface';

export interface RouteEntry {
  path: string;
  page: React.ComponentType;
  isAllowedCallback?: (userData: UserData | undefined) => boolean;
  subRoutes?: RouteEntry[];
}
