/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { renderError } from './components/helpers/RenderHelpers';
import { websiteBaseName } from './features/settings/constants/SettingsConstants';

import 'toastr/build/toastr.css';
import '@cloudscape-design/global-styles/index.css';
import './index.css';

import App from './App';

// Bootstrap the app
(() => {
  const root = createRoot(document.getElementById('root')!);

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        cacheTime: 5 * 60 * 1000, // 5min default caching
        staleTime: 5 * 60 * 1000, // necessary for avoiding to make additional queries at every component mount
        refetchOnWindowFocus: false,
        retry: false, // we have a retry mechanism in our ApiHelpers
      },
    },
  });
  try {
    // render the application
    root.render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter basename={websiteBaseName}>
          <App />
        </BrowserRouter>
      </QueryClientProvider>,
    );
  } catch (err) {
    // eslint-disable-next-line no-console
    console.log(err);
    renderError(err as Error, root);
  }
})();
