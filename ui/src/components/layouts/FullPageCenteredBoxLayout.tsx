/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export const FullPageCenteredBoxLayout = ({ children }: { children: JSX.Element | JSX.Element[] }) => (
  <div
    style={{
      display: 'flex',
      minHeight: '100vh',
      alignContent: 'center',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <div
      style={{
        width: 400,
        height: 400,
      }}
    >
      {children}
    </div>
  </div>
);
