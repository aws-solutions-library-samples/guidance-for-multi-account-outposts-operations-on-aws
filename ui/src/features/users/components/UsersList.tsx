/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Header from '@cloudscape-design/components/header';
import Table, { TableProps } from '@cloudscape-design/components/table';
import Box from '@cloudscape-design/components/box';
import StatusIndicator from '@cloudscape-design/components/status-indicator';
import TextFilter from '@cloudscape-design/components/text-filter';
import { useCollection } from '@cloudscape-design/collection-hooks';
import Pagination from '@cloudscape-design/components/pagination';
import { ErrorBox } from '../../../components/helpers/ErrorBox';
import { useGetUsersQuery } from '../queries/UsersQueries';
import { UserData } from '../types/UserInterface';
import { RoutingButton } from '../../../components/routing/RoutingButton';
import { RoutingLink } from '../../../components/routing/RoutingLink';

export const UsersList = () => {
  const { data, error, isLoading } = useGetUsersQuery(5 * 60 * 1000);
  const { items, filteredItemsCount, collectionProps, filterProps, paginationProps } = useCollection<UserData>(
    data?.items || [],
    {
      filtering: {
        empty: (
          <Box textAlign="center" color="inherit">
            <b>No Users</b>
            <Box padding={{ bottom: 's' }} variant="p" color="inherit">
              No Users to display.
            </Box>
          </Box>
        ),
        noMatch: (
          <Box textAlign="center" color="inherit">
            <b>No match</b>
            <Box padding={{ bottom: 's' }} variant="p" color="inherit">
              No Users match your query.
            </Box>
          </Box>
        ),
      },
      pagination: { pageSize: 10 },
      sorting: {},
      selection: {},
    },
  );

  if (error) {
    return <ErrorBox error={error} />;
  }

  const columnDefinitions: TableProps.ColumnDefinition<UserData>[] = [
    {
      id: 'username',
      header: 'Username',
      // use query params as uid can be an email and a pathname with a period '.' will create issues on refresh
      cell: (item) => (
        <RoutingLink href={`/users/details?username=${encodeURIComponent(item.uid)}`}>{item.username}</RoutingLink>
      ),
      sortingField: 'username',
      isRowHeader: true,
    },
    {
      id: 'email',
      header: 'Email',
      cell: (item) => item.email || '-',
      sortingField: 'email',
      maxWidth: 300,
    },
    {
      id: 'enabled',
      header: 'Access',
      cell: (item) => {
        if (item.enabled) {
          return <StatusIndicator>Enabled</StatusIndicator>;
        }
        return <StatusIndicator type="error">Blocked</StatusIndicator>;
      },
    },
  ];

  return (
    <Table
      {...collectionProps}
      columnDefinitions={columnDefinitions}
      empty={
        <Box textAlign="center" color="inherit">
          <b>No Users</b>
          <Box padding={{ bottom: 's' }} variant="p" color="inherit">
            No Users to display.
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
      header={
        <Header
          actions={<RoutingButton href="/users/add/cognito">Add Cognito User</RoutingButton>}
          counter={`(${(data?.items || []).length})`}
        >
          Users
        </Header>
      }
      items={items}
      loading={isLoading}
      loadingText="Loading users"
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
      trackBy="uid"
      variant="embedded"
    />
  );
};
