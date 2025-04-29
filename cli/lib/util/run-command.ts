/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import chalk from 'chalk';
import { type StdioOptions } from 'child_process';
import spawn from 'cross-spawn';
import once from 'lodash/once';

import { logger } from './logger';

// to help avoid unleashing Zalgo see http://blog.izs.me/post/59142742143/designing-apis-for-asynchrony
const callLater = (callback: (...args: unknown[]) => void, ...args: unknown[]) => {
  setImmediate(() => {
    callback(...args);
  });
};

export const runCommand = ({
  command,
  args,
  successCodes = [0],
  cwd,
  silent,
  env = {},
  stdout = logger,
  stdio = 'inherit',
}: {
  command: string;
  args: string[];
  successCodes?: number[];
  cwd: string;
  env?: Record<string, string>;
  stdout?: { log: (msg: string) => void };
  stdio?: StdioOptions | undefined;
  silent?: boolean;
}) => {
  if (!silent) {
    stdout.log(
      `${chalk.green('CWD:')} ${chalk.cyan(cwd)}\n${chalk.green('Running:')} ${chalk.cyan(
        `${command} ${args.join(' ')}`,
      )}`,
    );
  }
  const child = spawn(command, args, { stdio, env: { ...process.env, ...env }, cwd });

  process.once('SIGINT', () => {
    stdout.log(chalk.yellow('Interrupt received, stopping child process'));
    child.kill('SIGINT');
    process.exit(1);
  });

  return new Promise((resolve, reject) => {
    // we are using _.once() because the error and exit events might be fired one after the other
    // see https://nodejs.org/api/child_process.html#child_process_event_error
    const rejectOnce = once(reject);
    const resolveOnce = once(resolve);
    const errors: string[] = [];

    if (child.stdout) {
      child.stdout.on('data', (data) => {
        stdout.log(data);
      });
    }
    if (child.stderr) {
      child.stderr.on('data', (data) => {
        errors.push(data.toString().trim());
      });
    }
    child.on('exit', (code) => {
      if (successCodes.includes(code || 0)) {
        callLater(resolveOnce);
      } else {
        callLater(rejectOnce, new Error(`process exited with code ${code}: ${errors.join('\n')}`));
      }
    });
    child.on('error', () => callLater(rejectOnce, new Error('Failed to start child process.')));
  });
};
