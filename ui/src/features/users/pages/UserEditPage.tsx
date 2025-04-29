/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';
import Header from '@cloudscape-design/components/header';
import { BasicProgressPlaceholder } from '../../../components/progress/BasicProgressPlaceholder';
import { ErrorBox } from '../../../components/helpers/ErrorBox';
import { navigateFn } from '../../../helpers/RoutingHelpers';
import { displayError, displaySuccess } from '../../../helpers/NotificationHelpers';
import { useGetUserByUidQuery, useUpdateUserMutation } from '../queries/UsersQueries';
import { useGetUserRolesQuery } from '../queries/UserRolesQueries';
import { UserForm } from '../components/UserForm';
import { AddLocalUserForm } from '../types/AddLocalUserFormInterface';

const UserEditPage = () => {
  const navigate = navigateFn({
    navigate: useNavigate(),
    location: useLocation(),
  });
  const { id } = useParams<{ id: string }>();
  const { userRoles, userRolesLoading, userRolesError } = useGetUserRolesQuery();
  const { data: user, isLoading, error } = useGetUserByUidQuery(id);
  const [updatedUser, setUpdatedUser] = useState<AddLocalUserForm>({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    userRoles: [],
    enabled: true,
  });

  const backToList = () => navigate('/users');

  const updateUserMutation = useUpdateUserMutation({
    onSuccess: () => {
      displaySuccess('Updated user successfully');
      backToList();
    },
    onError: (error) => {
      displayError(error);
    },
  });
  const handleFormSubmission = async () => {
    const { firstName, lastName, email, userRoles, enabled } = updatedUser;
    const userToUpdate = { ...user!, firstName, lastName, email, userRoles, enabled, claims: {} };

    // allow updating only firstName, lastName and email in case self-service update (i.e., adminMode = false)
    await updateUserMutation.mutateAsync(userToUpdate);
  };

  useEffect(() => {
    if (user) {
      setUpdatedUser({
        username: user.username || '',
        email: user.email || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        userRoles: user.userRoles || [],
        enabled: user.enabled,
      });
    }
  }, [user]);

  if (error || userRolesError) {
    return <ErrorBox error={error || userRolesError!} />;
  }
  if (isLoading || userRolesLoading) {
    return <BasicProgressPlaceholder />;
  }

  return (
    <UserForm
      actions={
        <SpaceBetween direction="horizontal" size="xs">
          <Button formAction="none" variant="link" onClick={backToList} disabled={updateUserMutation.isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleFormSubmission} loading={updateUserMutation.isLoading}>
            Submit
          </Button>
        </SpaceBetween>
      }
      header={<Header variant="h1">Edit user</Header>}
      setUser={setUpdatedUser}
      user={updatedUser}
      userRoles={userRoles || []}
    />
  );
};

export default UserEditPage;
