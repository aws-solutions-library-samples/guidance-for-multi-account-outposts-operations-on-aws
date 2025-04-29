/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Container from '@cloudscape-design/components/container';
import ContentLayout from '@cloudscape-design/components/content-layout';
import Header from '@cloudscape-design/components/header';
import { useEffect, useState } from 'react';
import { ErrorBox } from '../../../components/helpers/ErrorBox';
import { getHelloMessages } from '../api/HelloApi';
import { HelloMessage } from '../types/HelloInterface';

const HelloPageReactHooks = () => {
  const [data, setData] = useState<HelloMessage[]>([]);
  const [error, setError] = useState();

  useEffect(() => {
    getHelloMessages().then(setData).catch(setError);
  }, []); // Dependency array is empty so the effect only runs once

  const renderMessages = (messages: HelloMessage[]) =>
    messages.length > 0 ? (
      <ul>
        {messages.map((item, index) => (
          <li key={index}>{item.message}</li>
        ))}
      </ul>
    ) : (
      <>Sorry, no hello messages to display</>
    );

  const renderContent = () => data && renderMessages(data);

  const renderError = () => <ErrorBox error={error!} />;

  // Initially error will be undefined so renderContent will be called, rendering nothing since the
  // data will also be undefined. useEffect will then be called; if it returns an error this will
  // be stored in error, causing renderError to be called. Otherwise, the retrieved messages will be
  // stored in data; renderContent will then display them
  return (
    <ContentLayout header={<Header variant="h1">Hello React Hooks</Header>}>
      <Container>{error ? renderError() : renderContent()}</Container>
    </ContentLayout>
  );
};

export default HelloPageReactHooks;
