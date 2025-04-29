/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Container from '@cloudscape-design/components/container';
import Spinner from '@cloudscape-design/components/spinner';
import Box from '@cloudscape-design/components/box';
import { FullPageCenteredBoxLayout } from './FullPageCenteredBoxLayout';

export const LoadingLayout = () => (
  <FullPageCenteredBoxLayout>
    <Container>
      <Box textAlign="center">
        <Spinner size="large" />
        <Box>Loading, please wait...</Box>
      </Box>
    </Container>
  </FullPageCenteredBoxLayout>
);
