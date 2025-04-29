/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ConsoleHandler } from 'https://deno.land/std@0.160.0/log/handlers.ts';
import chalkin from 'https://deno.land/x/chalkin@v0.1.3/mod.ts';

const consoleHandlerInfo = new ConsoleHandler('INFO');
const consoleHandlerError = new ConsoleHandler('ERROR');

export const logHeading = (msg: string) => consoleHandlerInfo.log(chalkin.bold(`\n${msg}`));
export const logInfo = (msg: string) => consoleHandlerInfo.log(chalkin.blue(msg));
export const logError = (msg: string) => consoleHandlerError.log(chalkin.red(msg));
