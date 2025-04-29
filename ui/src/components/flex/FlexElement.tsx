/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export interface FlexElementProps {
  alignSelf?: 'auto' | 'stretch' | 'flex-start' | 'flex-end' | 'center' | 'baseline';
  flex?: string;
  order?: number;
  children: React.ReactNode;
}

export const FlexElement = ({ alignSelf = 'auto', flex = '', order = 0, children }: FlexElementProps) => (
  <div
    style={{
      alignSelf,
      flex,
      order,
    }}
  >
    {children}
  </div>
);
