/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
const toAlphanumeric = (s: string) => s.replace(/[^a-z0-9]/gi, '');
const toLabel = (a: object) => Object.values(a).join('');
export const toAlphanumericLabel = (a: object) => toAlphanumeric(toLabel(a));
