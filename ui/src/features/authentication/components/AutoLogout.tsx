/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useState, useMemo } from 'react';
import Box from '@cloudscape-design/components/box';
import Button from '@cloudscape-design/components/button';
import Modal from '@cloudscape-design/components/modal';
import SpaceBetween from '@cloudscape-design/components/space-between';
import TextContent from '@cloudscape-design/components/text-content';
import { useIdleTimer } from 'react-idle-timer';

import { logoutAndRedirect } from '../helpers/AuthenticationHelpers';
import { useApplicationContext } from '../../../context/ApplicationContext';

const dialogTimeoutSeconds = 10;

export const AutoLogout = () => {
  const { settings, websiteBaseUrl } = useApplicationContext();
  const [dialogCountDown, setDialogCountDown] = useState<number | undefined>(undefined);
  const [intervalId, setIntervalId] = useState<number | undefined>(undefined);
  const modalOpen = useMemo(() => dialogCountDown! >= 0, [dialogCountDown]);

  const stopInterval = () => {
    if (typeof intervalId !== 'undefined') {
      clearInterval(intervalId!);
      setIntervalId(undefined);
    }
    setDialogCountDown(undefined);
  };

  const cancelDialogCountDown = () => {
    stopInterval();
  };

  const doLogout = () => {
    stopInterval();
    return logoutAndRedirect(websiteBaseUrl);
  };

  const handleLogout = () => doLogout();
  const startDialogCountDown = () => {
    if (typeof intervalId !== 'undefined') return;
    let localCount = dialogTimeoutSeconds;
    setDialogCountDown(localCount);

    const intId = window.setInterval(() => {
      if (localCount <= 0) {
        doLogout();
      } else {
        setDialogCountDown(localCount);
        localCount -= 1;
      }
    }, 1000);

    setIntervalId(intId);
  };

  const { isIdle } = useIdleTimer({
    onIdle: startDialogCountDown,
    timeout: 1000 * 60 * Number(settings.autoLogoutTimeoutInMinutes),
  });

  if (!isIdle() && !modalOpen) {
    return <></>;
  }

  return (
    <>
      <Modal
        onDismiss={cancelDialogCountDown}
        visible={modalOpen}
        closeAriaLabel="Close modal"
        footer={
          <Box float="right">
            <SpaceBetween direction="horizontal" size="xs">
              <Button variant="normal" onClick={handleLogout}>
                Log Out
              </Button>
              <Button variant="primary" onClick={cancelDialogCountDown}>
                Keep Me Logged In
              </Button>
            </SpaceBetween>
          </Box>
        }
        header="Are you still there?"
      >
        <TextContent>
          <span>For security purposes, you will be logged out in </span>
          <strong>{dialogCountDown}</strong>
          <span> seconds.</span>
        </TextContent>
      </Modal>
    </>
  );
};
