/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { defineConfig, loadEnv } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react-swc';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const basePath = (env.STAGE && `/${env.STAGE}/`) || env.VITE_PUBLIC_URL;
  // eslint-disable-next-line no-console
  console.log(`Building UI for STAGE: "${env.STAGE}"`);
  const apiPath = path.posix.join(basePath || '', 'api');

  return {
    plugins: [react()],
    server: {
      port: 3000,
      proxy: {
        // map the /<stage>/api call to the local backend server
        [apiPath]: 'http://127.0.0.1:4000/',
      },
    },
    build: {
      outDir: 'build',
    },
    resolve: {
      alias: [
        {
          find: 'react',
          replacement: path.resolve('node_modules/react'),
        },
        {
          find: 'react-dom',
          replacement: path.resolve('node_modules/react-dom'),
        },
      ],
    },
    base: basePath,
  };
});
