/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Button, Container, ContentLayout, Header, TextContent } from '@cloudscape-design/components';
import { FC } from 'react';
import { useApplicationContext } from '../../context/ApplicationContext';

const DashboardsPage: FC = () => {
  const { settings } = useApplicationContext();
  const aggregatedDashUrl = `https://${settings.region}.console.aws.amazon.com/cloudwatch/home?region=${settings.region}#dashboards:`;

  return (
    <ContentLayout header={<Header variant="h1">Dashboards</Header>}>
      <Container>
        <TextContent>
          <h3>1. Log in</h3>
          <p>
            You need to log in to the owner account of the AWS outpost. You can do this via the normal means depending
            on how your outpost is set up, for example via Amazon IAM Identity Center.
          </p>
          <h3>2. Click below</h3>
          <p>
            <Button
              href={aggregatedDashUrl}
              target="_blank"
              iconAlign="right"
              iconName="external"
              variant="inline-link"
            >
              Outpost usage dashboards
            </Button>
          </p>
        </TextContent>
      </Container>
    </ContentLayout>
  );
};

export default DashboardsPage;
