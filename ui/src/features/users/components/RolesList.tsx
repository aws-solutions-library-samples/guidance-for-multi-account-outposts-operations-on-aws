/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useCollection } from '@cloudscape-design/collection-hooks';
import Box from '@cloudscape-design/components/box';
import TextFilter from '@cloudscape-design/components/text-filter';
import Table, { TableProps } from '@cloudscape-design/components/table';
import Header from '@cloudscape-design/components/header';
import Pagination from '@cloudscape-design/components/pagination';
import { ErrorBox } from '../../../components/helpers/ErrorBox';
import { useGetUserRolesQuery } from '../queries/UserRolesQueries';
import { UserRoleData } from '../types/UserRoleInterface';

export const RolesList = () => {
  const { userRoles, userRolesError, userRolesLoading } = useGetUserRolesQuery();
  const { items, filteredItemsCount, collectionProps, filterProps, paginationProps } = useCollection<UserRoleData>(
    userRoles || [],
    {
      filtering: {
        empty: (
          <Box textAlign="center" color="inherit">
            <b>No roles</b>
            <Box padding={{ bottom: 's' }} variant="p" color="inherit">
              No roles to display.
            </Box>
          </Box>
        ),
        noMatch: (
          <Box textAlign="center" color="inherit">
            <b>No match</b>
            <Box padding={{ bottom: 's' }} variant="p" color="inherit">
              No roles match your query.
            </Box>
          </Box>
        ),
      },
      pagination: { pageSize: 10 },
      sorting: {},
      selection: {},
    },
  );
  if (userRolesError) {
    return <ErrorBox error={userRolesError} />;
  }

  const columnDefinitions: TableProps.ColumnDefinition<UserRoleData>[] = [
    {
      id: 'id',
      header: 'User Role Name',
      cell: (item) => item.id || '-',
      sortingField: 'id',
      isRowHeader: true,
    },
    {
      id: 'description',
      header: 'Description',
      cell: (item) => item.description || '-',
      sortingField: 'description',
    },
  ];

  return (
    <Table
      {...collectionProps}
      columnDefinitions={columnDefinitions}
      empty={
        <Box textAlign="center" color="inherit">
          <b>No roles</b>
          <Box padding={{ bottom: 's' }} variant="p" color="inherit">
            No roles to display.
          </Box>
        </Box>
      }
      filter={
        <TextFilter
          {...filterProps}
          countText={filteredItemsCount === 1 ? `1 match` : `${filteredItemsCount} matches`}
          filteringAriaLabel="Filter users"
        />
      }
      header={<Header counter={`(${(userRoles || []).length})`}>Users Roles</Header>}
      items={items}
      loading={userRolesLoading}
      loadingText="Loading roles"
      pagination={
        <Pagination
          {...paginationProps}
          ariaLabels={{
            nextPageLabel: 'Next page',
            pageLabel: (pageNumber) => `Go to page ${pageNumber}`,
            previousPageLabel: 'Previous page',
          }}
        />
      }
      resizableColumns
      trackBy="id"
      variant="embedded"
    />
  );
};
