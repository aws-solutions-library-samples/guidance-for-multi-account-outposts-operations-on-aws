/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Form from '@cloudscape-design/components/form';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Container from '@cloudscape-design/components/container';
import FormField from '@cloudscape-design/components/form-field';
import Input from '@cloudscape-design/components/input';
import Button from '@cloudscape-design/components/button';
import Header from '@cloudscape-design/components/header';
import { navigateFn } from '../../../helpers/RoutingHelpers';
import { displaySuccess, displayError } from '../../../helpers/NotificationHelpers';
import { useAuthenticatedContext } from '../context/AuthenticatedContext';
import { useUpdateCurrentUserMutation } from '../queries/CurrentUserQueries';

const UserProfileEdit = () => {
  const { currentUser } = useAuthenticatedContext();
  const navigate = navigateFn({
    navigate: useNavigate(),
    location: useLocation(),
  });
  const [processing, setProcessing] = useState(false);
  const [userUpdated, setUpdatedUser] = useState<{ email: string; firstName: string; lastName: string }>({
    email: currentUser.email || '',
    firstName: currentUser.firstName || '',
    lastName: currentUser.lastName || '',
  });

  const userMutation = useUpdateCurrentUserMutation();

  const handleFormSubmission = async () => {
    setProcessing(true);
    const { firstName, lastName, email } = userUpdated;
    const userToUpdate = { ...currentUser, firstName, lastName, email, claims: {} };

    try {
      // allow updating only firstName, lastName and email in case self-service update (i.e., adminMode = false)
      await userMutation.mutateAsync(userToUpdate);
      displaySuccess('Updated user successfully');
    } catch (error) {
      displayError(error as Error);
    }
    setProcessing(false);
    backToProfile();
  };

  const backToProfile = () => navigate('/user/view');
  const setFieldValue = (field: string, value: string) => {
    setUpdatedUser({ ...userUpdated, [field]: value });
  };

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Form
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button formAction="none" variant="link" onClick={backToProfile} disabled={processing}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleFormSubmission} loading={processing}>
              Submit
            </Button>
          </SpaceBetween>
        }
        header={<Header variant="h1">User Profile</Header>}
      >
        <Container>
          <SpaceBetween direction="vertical" size="l">
            <FormField label="Email">
              <Input value={userUpdated.email} onChange={(event) => setFieldValue('email', event.detail.value)} />
            </FormField>
            <FormField label="First Name">
              <Input
                value={userUpdated.firstName}
                onChange={(event) => setFieldValue('firstName', event.detail.value)}
              />
            </FormField>
            <FormField label="Last Name">
              <Input value={userUpdated.lastName} onChange={(event) => setFieldValue('lastName', event.detail.value)} />
            </FormField>
          </SpaceBetween>
        </Container>
      </Form>
    </form>
  );
};

export default UserProfileEdit;
