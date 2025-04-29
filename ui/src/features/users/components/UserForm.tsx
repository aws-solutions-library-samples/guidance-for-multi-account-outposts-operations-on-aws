/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import React from 'react';
import Form from '@cloudscape-design/components/form';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Container from '@cloudscape-design/components/container';
import FormField from '@cloudscape-design/components/form-field';
import Input from '@cloudscape-design/components/input';
import Toggle from '@cloudscape-design/components/toggle';
import Multiselect from '@cloudscape-design/components/multiselect';
import { getUserRolesOptions } from '../helpers/UserRolesHelpers';
import { UserRoleData } from '../types/UserRoleInterface';
import { AddLocalUserForm } from '../types/AddLocalUserFormInterface';

export interface UserFormProps {
  actions: React.ReactNode;
  header: React.ReactNode;
  setUser: (user: AddLocalUserForm) => void;
  user: AddLocalUserForm;
  userRoles: UserRoleData[];
}

export const UserForm = ({ actions, header, setUser, user, userRoles }: UserFormProps) => {
  const setFieldValue = (field: keyof AddLocalUserForm, value: unknown) => {
    setUser({ ...user, [field]: value });
  };
  const userRoleOptions = getUserRolesOptions(userRoles);

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Form actions={actions} header={header}>
        <Container>
          <SpaceBetween direction="vertical" size="l">
            <FormField label="Email">
              <Input value={user.email} onChange={(event) => setFieldValue('email', event.detail.value)} />
            </FormField>
            <FormField label="First Name">
              <Input value={user.firstName} onChange={(event) => setFieldValue('firstName', event.detail.value)} />
            </FormField>
            <FormField label="Last Name">
              <Input value={user.lastName} onChange={(event) => setFieldValue('lastName', event.detail.value)} />
            </FormField>
            <FormField label="User Roles">
              <Multiselect
                selectedOptions={userRoleOptions.filter(({ value }) => user.userRoles.includes(value))}
                onChange={({ detail }) =>
                  setFieldValue(
                    'userRoles',
                    detail.selectedOptions.map(({ value }) => value),
                  )
                }
                deselectAriaLabel={(e) => `Remove ${e.label}`}
                options={userRoleOptions}
                filteringType="auto"
                placeholder="Choose roles"
                selectedAriaLabel="Selected"
              />
            </FormField>
            <FormField label="User can log into the solution?">
              <Toggle
                onChange={({ detail }) => setFieldValue('enabled', detail.checked)}
                checked={user.enabled}
              ></Toggle>
            </FormField>
          </SpaceBetween>
        </Container>
      </Form>
    </form>
  );
};
