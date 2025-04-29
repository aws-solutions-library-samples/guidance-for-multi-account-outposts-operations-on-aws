/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Alert from '@cloudscape-design/components/alert';
import Button from '@cloudscape-design/components/button';

export interface WarningBoxProps {
  warning: string | { message: string };
  onRetry?: () => Promise<void>;
}

export const WarningBox = ({ warning, onRetry }: WarningBoxProps) => {
  const handleRetry = () => {
    Promise.resolve()
      .then(() => onRetry!())
      .catch(() => {
        /* ignore */
      });
  };

  const defaultMessage = 'Hmm... something is needing your attention';
  const rawMessage = warning || defaultMessage;
  const message = typeof rawMessage === 'string' ? rawMessage : rawMessage?.message ?? defaultMessage;
  const shouldRetry = !!onRetry;

  const actions = shouldRetry ? <Button onClick={handleRetry}>Retry</Button> : undefined;

  return (
    <Alert statusIconAriaLabel="Warning" type="warning" action={actions} header="Warning">
      {message}
    </Alert>
  );
};
