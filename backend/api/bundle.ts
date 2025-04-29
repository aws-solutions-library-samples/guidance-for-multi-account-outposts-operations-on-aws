/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { build } from 'esbuild';

const tsconfig = './tsconfig.json';

build({
  platform: 'node',
  target: 'node18',
  bundle: true,
  sourcemap: 'external',
  tsconfig,
  entryPoints: ['./.build/index.js'],
  outfile: 'dist/index.js',
  loader: { '.node': 'copy' },
  minify: false, // minification may mess up stacktraces, disable if this causes problems
  external: ['aws-sdk', '@nestjs/microservices', '@nestjs/websockets', 'class-transformer/storage', '@aws-sdk/*'],
}).catch((e) => {
  // biome-ignore lint/nursery/noConsole:
  console.error('Failed to bundle');
  // biome-ignore lint/nursery/noConsole:
  console.error(e);
  process.exit(1);
});
