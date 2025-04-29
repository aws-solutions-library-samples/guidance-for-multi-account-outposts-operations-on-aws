/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import SpaceBetween from '@cloudscape-design/components/space-between';
import Spinner, { SpinnerProps } from '@cloudscape-design/components/spinner';
import Box from '@cloudscape-design/components/box';

export interface BasicProgressPlaceholderProps {
  size?: SpinnerProps.Size;
  loadingText?: string;
}

export const BasicProgressPlaceholder = ({
  size = 'large',
  loadingText = 'Loading, please wait...',
}: BasicProgressPlaceholderProps): JSX.Element => (
  <SpaceBetween size="s">
    <Spinner size={size} />
    <Box>{loadingText}</Box>
  </SpaceBetween>
);
