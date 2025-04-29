/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';
import Header from '@cloudscape-design/components/header';
import { displaySuccess, displayError } from '../../../helpers/NotificationHelpers';
import { navigateFn } from '../../../helpers/RoutingHelpers';
import { ErrorBox } from '../../../components/helpers/ErrorBox';
import { useGetUserRolesQuery } from '../queries/UserRolesQueries';
import { useAddUserMutation } from '../queries/UsersQueries';
import { AddLocalUserForm } from '../types/AddLocalUserFormInterface';
import { UserForm } from '../components/UserForm';
import { BasicProgressPlaceholder } from '../../../components/progress/BasicProgressPlaceholder';

const AddSingleCognitoUserPage = () => {
  const navigate = navigateFn({
    navigate: useNavigate(),
    location: useLocation(),
  });
  const { userRoles, userRolesError, userRolesLoading } = useGetUserRolesQuery();
  const [newUser, setNewUser] = useState<AddLocalUserForm>({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    userRoles: [],
    enabled: true,
  });

  const gotoUsersList = () => navigate('/users');

  const addUserMutation = useAddUserMutation({
    onSuccess: () => {
      displaySuccess('Added user successfully');

      gotoUsersList();
    },
    onError: (error) => {
      displayError(error);
    },
  });

  const handleFormSubmission = async () => {
    await addUserMutation.mutateAsync({
      ...newUser,
      username: newUser.email,
    });
  };

  if (userRolesError) {
    return <ErrorBox error={userRolesError!} />;
  }
  if (userRolesLoading) {
    return <BasicProgressPlaceholder />;
  }

  return (
    <UserForm
      actions={
        <SpaceBetween direction="horizontal" size="xs">
          <Button formAction="none" variant="link" onClick={gotoUsersList} disabled={addUserMutation.isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleFormSubmission} loading={addUserMutation.isLoading}>
            Submit
          </Button>
        </SpaceBetween>
      }
      header={<Header variant="h1">Add cognito user</Header>}
      setUser={setNewUser}
      user={newUser}
      userRoles={userRoles || []}
    />
  );
};

export default AddSingleCognitoUserPage;
