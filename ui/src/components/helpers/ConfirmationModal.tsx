/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import Modal from '@cloudscape-design/components/modal';
import Box from '@cloudscape-design/components/box';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';

export interface ConfirmationModalProps {
  open?: boolean;
  processing?: boolean;
  header?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

// expected props
// - open, whether the dialog should be visible or not.
// - onConfirm, handler method for the confirm case.
// - onCancel, handler method for the cancel case.
// - header (default to empty string)
// - message (default to empty string)
// - confirmLabel (default to 'Confirm')
// - cancelLabel (default to 'Cancel')
export const ConfirmationModal = ({
  open,
  processing = false,
  header = '',
  message = '',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onCancel,
  onConfirm,
}: ConfirmationModalProps): JSX.Element => (
  <Modal
    visible={!!open}
    size="small"
    onDismiss={onCancel}
    footer={
      <Box float="right">
        <SpaceBetween direction="horizontal" size="xs">
          <Button variant="link" onClick={onCancel} disabled={processing}>
            {cancelLabel}
          </Button>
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
