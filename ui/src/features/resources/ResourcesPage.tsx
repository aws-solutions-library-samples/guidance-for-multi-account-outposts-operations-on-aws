/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import type {
  AccountResourceThresholdsUsed,
  OutpostResourcesAvailableOutput,
  ResourceThresholdUsed,
} from '@amzn/ee-types';
import {
  Alert,
  Box,
  Button,
  Container,
  ContentLayout,
  ExpandableSection,
  Header,
  SpaceBetween,
  Spinner,
} from '@cloudscape-design/components';
import { FC, useEffect, useState } from 'react';

import ResourceEditor from './ResourceEditor';
import { getAccounts, getOutpostResourcesAvailable } from './ResourcesApi';

type AccountsResources = {
  accounts: AccountResourceThresholdsUsed[];
  resourcesAvailable: OutpostResourcesAvailableOutput;
};

const getAccountsResourcesFromApi = async (): Promise<AccountsResources> => {
  const accounts = await getAccounts();
  const resourcesAvailable = await getOutpostResourcesAvailable();
  const isAccountsError = accounts.some((accountResourceThresholdsUsed: AccountResourceThresholdsUsed) =>
    accountResourceThresholdsUsed.resourceThresholdsUsed.some(
      (resourceThresholdUsed: ResourceThresholdUsed) => resourceThresholdUsed.used === null,
    ),
  );
  const isResourcesAvailableError = Object.values(resourcesAvailable).every((value: number) => value === 0);
  if (isAccountsError || isResourcesAvailableError)
    return Promise.reject(new Error('Error loading resource usage and/or availability'));
  return {
    accounts,
    resourcesAvailable,
  };
};

const toAccounts = (props: AccountsResources) =>
  props.accounts.map((account: AccountResourceThresholdsUsed) => (
    <ExpandableSection key={account.id} variant="default" headerText={account.id}>
      <SpaceBetween size="m">
        {account.resourceThresholdsUsed.map((resources) => (
          <ResourceEditor
            key={`${account.id}${resources.resourceType}`}
            accountId={account.id}
            resources={resources}
            resourcesAvailable={props.resourcesAvailable}
          />
        ))}
      </SpaceBetween>
    </ExpandableSection>
  ));

const LoadError = () => (
  <Alert
    statusIconAriaLabel="error"
    type="error"
    header="Resource usage and/or availability metrics could not be loaded."
  >
    <SpaceBetween size="xs">
      <Box>Ensure the following are available:</Box>
      <SpaceBetween direction="horizontal" size="s">
        <Button
          href="https://docs.aws.amazon.com/outposts/latest/userguide/outposts-cloudwatch-metrics.html"
          target="_blank"
          iconAlign="right"
          iconName="external"
          variant="inline-link"
        >
          CloudWatch metrics for AWS Outposts
        </Button>
        <Button
          href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/metrics-dimensions.html#s3-outposts-cloudwatch-metrics"
          target="_blank"
          iconAlign="right"
          iconName="external"
          variant="inline-link"
        >
          Amazon S3 on Outposts metrics in CloudWatch
        </Button>
      </SpaceBetween>
    </SpaceBetween>
  </Alert>
);

const ResourcesPage: FC = () => {
  const [accountsResources, setAccountsResources] = useState({} as AccountsResources);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoadError, setIsLoadError] = useState(false);

  useEffect(() => {
    getAccountsResourcesFromApi()
      .then(setAccountsResources)
      .then(() => {
        setIsLoaded(true);
        setIsLoadError(false);
      })
      .catch(() => setIsLoadError(true))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <ContentLayout header={<Header variant="h1">Resources</Header>}>
      <Container>
        {isLoading && <Spinner />}
        {isLoadError && <LoadError />}
        {isLoaded && toAccounts(accountsResources)}
      </Container>
    </ContentLayout>
  );
};

export default ResourcesPage;
