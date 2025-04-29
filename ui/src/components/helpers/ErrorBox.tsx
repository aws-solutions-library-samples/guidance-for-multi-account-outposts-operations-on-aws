/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Alert from '@cloudscape-design/components/alert';
import Button from '@cloudscape-design/components/button';

export interface ErrorBoxProps {
  error: string | { message: string };
  onRetry?: () => Promise<void>;
}

export const ErrorBox = ({ error, onRetry }: ErrorBoxProps) => {
  const handleRetry = () => {
    Promise.resolve()
      .then(() => onRetry!())
      .catch(() => {
        /* ignore */
      });
  };

  const defaultMessage = 'Hmm... something went wrong';
  const rawMessage = error || defaultMessage;
  const message = typeof rawMessage === 'string' ? rawMessage : rawMessage?.message ?? defaultMessage;
  const shouldRetry = !!onRetry;

  let action;
  if (shouldRetry) {
    action = <Button onClick={handleRetry}>Retry</Button>;
  }

  return (
    <Alert statusIconAriaLabel="Error" type="error" header="A problem was encountered" action={action}>
      {message}
    </Alert>
  );
};
