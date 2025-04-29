/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Modal from '@cloudscape-design/components/modal';
import Box from '@cloudscape-design/components/box';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';

// expected props
// - open, whether the dialog should be visible or not.
// - onConfirm, handler method for the confirm case.
// - header (default to empty string)
// - message (default to empty string)
// - confirmLabel (default to 'Confirm')

export interface MessageModalProps {
  open?: boolean;
  processing?: boolean;
  header?: string;
  message?: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

const MessageModal = ({
  open,
  processing = false,
  header = '',
  message = '',
  confirmLabel = 'Confirm',
  onConfirm,
}: MessageModalProps): JSX.Element => (
  <Modal
    visible={!!open}
    size="small"
    onDismiss={onConfirm}
    footer={
      <Box float="right">
        <SpaceBetween direction="horizontal" size="xs">
          <Button variant="primary" onClick={onConfirm} loading={processing}>
            {confirmLabel}
          </Button>
        </SpaceBetween>
      </Box>
    }
    header={header}
  >
    {message}
  </Modal>
);

export default MessageModal;
