/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import DateRangePicker, { DateRangePickerProps } from '@cloudscape-design/components/date-range-picker';

export interface AbsoluteDateRangePickerProps {
  dateTimeConstraintText?: string;
  isDateEnabled?: DateRangePickerProps.IsDateEnabledFunction;
  onChange: ({ startDate, endDate }: { startDate: string | null; endDate: string | null }) => void;
  value: DateRangePickerProps.AbsoluteValue;
}

export const AbsoluteDateRangePicker = ({
  dateTimeConstraintText = '',
  isDateEnabled,
  onChange,
  value,
}: AbsoluteDateRangePickerProps) => (
  <DateRangePicker
    onChange={({ detail }) => {
      const newValue = (detail.value as DateRangePickerProps.AbsoluteValue) || null;

      onChange({
        startDate: newValue ? new Date(newValue.startDate).toISOString() : null,
        endDate: newValue ? new Date(newValue.endDate).toISOString() : null,
      });
    }}
    value={value}
    relativeOptions={[]}
    isDateEnabled={isDateEnabled}
    isValidRange={(range) => {
      if (!range) {
        return {
          valid: false,
          errorMessage: 'The selected date range is incomplete. Select a start and end date for the date range.',
        };
      }
      if (range.type === 'absolute') {
        const [startDateWithoutTime] = range.startDate.split('T') || [];
        const [endDateWithoutTime] = range.endDate.split('T');
        if (!startDateWithoutTime || !endDateWithoutTime) {
          return {
            valid: false,
            errorMessage: 'The selected date range is incomplete. Select a start and end date for the date range.',
          };
        }
        if (new Date(range.startDate).getTime() - new Date(range.endDate).getTime() > 0) {
          return {
            valid: false,
            errorMessage: 'The selected date range is invalid. The start date must be before the end date.',
          };
        }
      }
      return { valid: true };
    }}
    i18nStrings={{
      todayAriaLabel: 'Today',
      nextMonthAriaLabel: 'Next month',
      previousMonthAriaLabel: 'Previous month',
      customRelativeRangeDurationLabel: 'Duration',
      customRelativeRangeDurationPlaceholder: 'Enter duration',
      customRelativeRangeOptionLabel: 'Custom range',
      customRelativeRangeOptionDescription: 'Set a custom range in the past',
      customRelativeRangeUnitLabel: 'Unit of time',
      formatRelativeRange: (e) => {
        const n = e.amount === 1 ? e.unit : `${e.unit}s`;
        return `Last ${e.amount} ${n}`;
      },
      formatUnit: (e, n) => (n === 1 ? e : `${e}s`),
      dateTimeConstraintText,
      relativeModeTitle: 'Relative range',
      absoluteModeTitle: 'Absolute range',
      relativeRangeSelectionHeading: 'Choose a range',
      startDateLabel: 'Start date',
      endDateLabel: 'End date',
      startTimeLabel: 'Start time',
      endTimeLabel: 'End time',
      clearButtonLabel: 'Clear and dismiss',
      cancelButtonLabel: 'Cancel',
      applyButtonLabel: 'Apply',
    }}
    placeholder="Filter by a date and time range"
    rangeSelectorMode="absolute-only"
  />
);
