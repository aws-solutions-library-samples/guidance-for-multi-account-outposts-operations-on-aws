/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
#!/usr/bin/env -S deno run --allow-net --allow-read --allow-env --unstable --allow-sys --allow-run

import { getDates, getCloudWatchDelay } from './utils/date.ts';
import { datesConfig } from './config/dates-config.ts';
import { parse } from 'https://deno.land/std@0.160.0/flags/mod.ts';
import { PutMetricDataCommandOutput } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/commands/PutMetricDataCommand.ts';
import { outpostConfig } from './config/outpost-config.ts';
import { getPutMetricDataCommandInputs, putMetrics, getTotalMetrics } from './utils/metrics.ts';
import { metricsConfig } from './config/metrics-config.ts';
import { logHeading, logInfo, logError } from './utils/logging.ts';

const parsedArgs = parse(Deno.args);
const writeMetrics = parsedArgs['write-metrics'];

if (Object.keys(parsedArgs).find((arg: string) => arg.match(/(h|help)$/))) {
  logInfo(
    `usage: deno run --allow-net --allow-read --allow-env --unstable --allow-sys --allow-run put-metrics.ts
    [--region (default ${outpostConfig.awsRegion})]
    [--write-metrics (write the metrics to CloudWatch)]
    [--days-ago (days ago for the first metric timestamp, zero corresponds to now, default ${datesConfig.daysAgo})]
    [--step-minutes (minutes between metric timestamps, zero yields a singleton, default ${datesConfig.stepMinutes})]`,
  );
  logInfo('Warning: metrics cannot be deleted after they have been written');
  Deno.exit();
}

logHeading('Timestamps');
const daysAgo = parsedArgs['days-ago'] || datesConfig.daysAgo;
const stepMinutes = parsedArgs['step-minutes'] || datesConfig.stepMinutes;
const dates = getDates(daysAgo, stepMinutes);
logInfo(`Starting ${daysAgo} day(s) ago in steps of ${stepMinutes} minute(s)`);
logInfo(Deno.inspect(dates));

logHeading('Metrics');
const putMetricDataCommandInputs = getPutMetricDataCommandInputs(dates, metricsConfig);
logInfo(Deno.inspect(putMetricDataCommandInputs, { depth: 6 }));

const totalMetrics = getTotalMetrics(putMetricDataCommandInputs);
if (totalMetrics > metricsConfig.maximumTotalMetrics) {
  logError(
    `Error: total metrics (${totalMetrics}) exceeds maximum (${metricsConfig.maximumTotalMetrics}) defined in metrics-config.ts; exiting`,
  );
  Deno.exit(1);
}

if (!writeMetrics) {
  logHeading(`Metrics were not written to CloudWatch; run with --write-metrics to write to CloudWatch
  Warning: metrics cannot be deleted after they have been written`);
  Deno.exit();
}

logHeading('Writing metrics to CloudWatch');
const region = parsedArgs['region'] || outpostConfig.awsRegion;
await putMetrics(region, putMetricDataCommandInputs)
  .then((putMetricAlarmCommandOutputs: PutMetricDataCommandOutput[]) =>
    logHeading(
      `${putMetricAlarmCommandOutputs.length} written to CloudWatch in region ${region}. Allow ${getCloudWatchDelay(
        dates,
      )} for the data to appear in CloudWatch`,
    ),
  )
  .catch((error) => {
    logError('Error writing metrics');
    logError(error);
  });
