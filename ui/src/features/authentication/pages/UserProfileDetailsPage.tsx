/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Container from '@cloudscape-design/components/container';
import ContentLayout from '@cloudscape-design/components/content-layout';
import Header from '@cloudscape-design/components/header';
import SpaceBetween from '@cloudscape-design/components/space-between';

import { ValueWithLabel } from '../../../components/helpers/ValueWithLabel';
import { useAuthenticatedContext } from '../context/AuthenticatedContext';

const UserProfileDetails = () => {
  const { currentUser } = useAuthenticatedContext();

  return (
    <ContentLayout header={<Header headingTagOverride="h1">User Profile</Header>}>
      <Container>
        <SpaceBetween size="l">
          <ValueWithLabel label="Username">{currentUser.username}</ValueWithLabel>
          <ValueWithLabel label="First Name">{currentUser.firstName || '-'}</ValueWithLabel>
          <ValueWithLabel label="Last Name">{currentUser.lastName || '-'}</ValueWithLabel>
          <ValueWithLabel label="Email">{currentUser.email}</ValueWithLabel>
          <ValueWithLabel label="User Roles">{currentUser.userRoles}</ValueWithLabel>
        </SpaceBetween>
      </Container>
    </ContentLayout>
  );
};

export default UserProfileDetails;
