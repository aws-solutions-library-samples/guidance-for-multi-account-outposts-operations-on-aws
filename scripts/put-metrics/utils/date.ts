/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
enum DateUnit {
  'DAY',
  'HOUR',
  'MINUTE',
  'SECOND',
}

const toMillisecondsCurried =
  (units: DateUnit) =>
  (duration: number): number => {
    switch (units) {
      case DateUnit.SECOND:
        return duration * 1000;
      case DateUnit.MINUTE:
        return secondsToMilliseconds(duration) * 60;
      case DateUnit.HOUR:
        return minutesToMilliseconds(duration) * 60;
      case DateUnit.DAY:
        return hoursToMilliseconds(duration) * 24;
    }
  };

export const secondsToMilliseconds = toMillisecondsCurried(DateUnit.SECOND);
export const minutesToMilliseconds = toMillisecondsCurried(DateUnit.MINUTE);
export const hoursToMilliseconds = toMillisecondsCurried(DateUnit.HOUR);
export const daysToMilliseconds = toMillisecondsCurried(DateUnit.DAY);

export const getDates = (daysAgo: number, stepMinutes: number): Date[] => {
  const totalDates =
    stepMinutes === 0 ? 1 : Math.round(daysToMilliseconds(daysAgo) / minutesToMilliseconds(stepMinutes));
  const startMilliseconds = new Date().getTime() - daysToMilliseconds(daysAgo);
  return Array.from(Array(totalDates), (_, step) => startMilliseconds + minutesToMilliseconds(step * stepMinutes)).map(
    (milliseconds: number) => new Date(milliseconds),
  );
};

const hoursAgo = (date: Date) => Math.round((new Date().getTime() - date.getTime()) / hoursToMilliseconds(1));

/**
 * @param dates timestamps of data to be published to CloudWatch
 * @returns delay before published data will be visible in CloudWatch
 * @see https://awscli.amazonaws.com/v2/documentation/api/latest/reference/cloudwatch/put-metric-data.html */
export const getCloudWatchDelay = (dates: Date[]) => {
  const [earliestDate] = dates.sort();
  const hoursAgoEarliestDate = hoursAgo(earliestDate);
  if (hoursAgoEarliestDate >= 24) return 'up to 48 hours';
  else if (hoursAgoEarliestDate >= 3) return 'up to 2 hours';
  return 'a few minutes';
};
