/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Container from '@cloudscape-design/components/container';
import { Root } from 'react-dom/client';
import { FullPageCenteredBoxLayout } from '../layouts/FullPageCenteredBoxLayout';
import { ErrorBox } from './ErrorBox';

export const renderError = (err: Error, root: Root) =>
  root.render(
    <FullPageCenteredBoxLayout>
      <Container>
        <ErrorBox error={err} />
      </Container>
    </FullPageCenteredBoxLayout>,
  );
