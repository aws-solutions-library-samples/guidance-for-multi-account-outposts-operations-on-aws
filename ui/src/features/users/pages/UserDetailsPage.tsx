/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '@cloudscape-design/components/button';
import Container from '@cloudscape-design/components/container';
import ContentLayout from '@cloudscape-design/components/content-layout';
import Header from '@cloudscape-design/components/header';
import SpaceBetween from '@cloudscape-design/components/space-between';
import StatusIndicator from '@cloudscape-design/components/status-indicator';
import Box from '@cloudscape-design/components/box';
import ColumnLayout from '@cloudscape-design/components/column-layout';
import { BasicProgressPlaceholder } from '../../../components/progress/BasicProgressPlaceholder';
import { displayError } from '../../../helpers/NotificationHelpers';
import { navigateFn } from '../../../helpers/RoutingHelpers';
import { ErrorBox } from '../../../components/helpers/ErrorBox';
import { useDeleteUserMutation, useGetUserByUidQuery, useUpdateUserMutation } from '../queries/UsersQueries';
import { UserData } from '../types/UserInterface';
import { ValueWithLabel } from '../../../components/helpers/ValueWithLabel';

const UserDetailsPage = () => {
  // use query params as uid can be an email and a pathname with a period '.' will create issues on refresh
  const [searchParams] = useSearchParams();
  const id = searchParams.get('username')!;

  const navigate = navigateFn({
    navigate: useNavigate(),
    location: useLocation(),
  });
  const { data, error, isLoading } = useGetUserByUidQuery(id);
  const updateUserMutation = useUpdateUserMutation({
    onError: (error) => {
      displayError(error);
    },
  });
  const deleteUserMutation = useDeleteUserMutation({
    onSuccess: () => {
      backToList();
    },
    onError: (error) => {
      displayError(error);
    },
  });

  const handleApproveDisapproveClick = async (user: UserData, enabled: boolean) => {
    await updateUserMutation.mutateAsync({ ...user, enabled, claims: {} });
  };

  const handleEditClick = () => navigate(`/users/edit/${encodeURIComponent(id!)}`);

  const backToList = () => navigate('/users');

  const handleDeleteClick = async () => {
    await deleteUserMutation.mutateAsync(id!);
  };

  const processing = updateUserMutation.isLoading || deleteUserMutation.isLoading;

  const renderDetailViewButtons = (user: UserData) => {
    const buttons = [];
    buttons.push(
      <Button
        key="delete-user-button"
        iconName="remove"
        onClick={handleDeleteClick}
        disabled={processing}
        variant="primary"
      >
        Delete
      </Button>,
    );

    if (user.enabled) {
      buttons.push(
        <Button
          key="block-user-button"
          iconName="status-negative"
          onClick={() => handleApproveDisapproveClick(user, false)}
          disabled={processing}
        >
          Block access
        </Button>,
      );
    } else {
      buttons.push(
        <Button
          key="enabled-user-button"
          iconName="status-positive"
          onClick={() => handleApproveDisapproveClick(user, true)}
          disabled={processing}
        >
          Unblock
        </Button>,
      );
    }

    buttons.push(
      <Button key="edit-user-button" iconName="edit" onClick={handleEditClick} disabled={processing} variant="link">
        Edit
      </Button>,
    );

    return (
      <ColumnLayout columns={2}>
        <Button variant="link" onClick={backToList} disabled={processing}>
          Back to list
        </Button>
        <Box float="right">
          <SpaceBetween size="xs" direction="horizontal">
            {buttons}
          </SpaceBetween>
        </Box>
      </ColumnLayout>
    );
  };

  if (error) {
    return <ErrorBox error={error} />;
  }
  if (isLoading) {
    return <BasicProgressPlaceholder />;
  }

  return (
    <ContentLayout header={<Header headingTagOverride="h1">User Details</Header>}>
      <Container footer={renderDetailViewButtons(data)}>
        <SpaceBetween size="l">
          <ValueWithLabel label="Username">{data.username}</ValueWithLabel>
          <ValueWithLabel label="First Name">{data.firstName || '-'}</ValueWithLabel>
          <ValueWithLabel label="Last Name">{data.lastName || '-'}</ValueWithLabel>
          <ValueWithLabel label="Email">{data.email}</ValueWithLabel>
          <ValueWithLabel label="User Roles">{data.userRoles}</ValueWithLabel>
          <ValueWithLabel label="Access">
            {data.enabled ? (
              <StatusIndicator>Enabled</StatusIndicator>
            ) : (
              <StatusIndicator type="error">Blocked</StatusIndicator>
            )}
          </ValueWithLabel>
        </SpaceBetween>
      </Container>
    </ContentLayout>
  );
};

export default UserDetailsPage;
