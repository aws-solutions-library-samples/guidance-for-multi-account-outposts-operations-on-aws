/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Box from '@cloudscape-design/components/box';

export interface ValueWithLabelProps {
  label: string;
  children: React.ReactNode;
}

export const ValueWithLabel = ({ label, children }: ValueWithLabelProps) => (
  <div>
    <Box variant="awsui-key-label">{label}</Box>
    <div>{children}</div>
  </div>
);
