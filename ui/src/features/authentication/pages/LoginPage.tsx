/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useState } from 'react';
import Box from '@cloudscape-design/components/box';
import Container from '@cloudscape-design/components/container';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';
import { displayError } from '../../../helpers/NotificationHelpers';
import { redirectToLogin } from '../helpers/AuthenticationHelpers';
import { FullPageCenteredBoxLayout } from '../../../components/layouts/FullPageCenteredBoxLayout';
import { useApplicationContext } from '../../../context/ApplicationContext';

const Login = () => {
  const { assets, branding, websiteBaseUrl } = useApplicationContext();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // Login is always a redirect, so we leave `loading` as true unless there is an error
    setLoading(true);

    try {
      await redirectToLogin(websiteBaseUrl);
    } catch (err) {
      displayError(`${err}`);
      setLoading(false);
    }
  };

  return (
    <FullPageCenteredBoxLayout>
      <Container
        header={
          <Box variant="h2" textAlign="center">
            {branding.login.title}
          </Box>
        }
        footer={
          <Box textAlign="center">
            <Button onClick={handleLogin} loading={loading} variant="primary">
              Login
            </Button>
          </Box>
        }
      >
        <SpaceBetween size="l">
          <Box textAlign="center">
            <img
              width="100"
              src={assets.images.loginImage}
              alt={branding.main.title}
              style={{ marginLeft: 'auto', marginRight: 'auto' }}
            />
          </Box>

          <Box textAlign="center">{branding.login.subtitle}</Box>
        </SpaceBetween>
      </Container>
    </FullPageCenteredBoxLayout>
  );
};

export default Login;
