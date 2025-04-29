/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Tabs from '@cloudscape-design/components/tabs';
import { RolesList } from '../components/RolesList';
import { UsersList } from '../components/UsersList';

const UsersPage = () => (
  <Tabs
    tabs={[
      {
        label: 'Users',
        id: 'users',
        content: <UsersList />,
      },
      {
        label: 'Roles',
        id: 'roles',
        content: <RolesList />,
      },
    ]}
  />
);

export default UsersPage;
