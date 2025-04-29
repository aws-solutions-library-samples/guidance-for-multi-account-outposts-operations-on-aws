/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useNavigate } from 'react-router-dom';
import Button, { ButtonProps } from '@cloudscape-design/components/button';

export type RoutingButtonProps = Omit<ButtonProps, 'onFollow'> & { href: string };

export const RoutingButton = ({ children, href, ...props }: RoutingButtonProps) => {
  const navigate = useNavigate();

  return (
    <Button
      href={href}
      onFollow={(event) => {
        event.preventDefault();
        navigate(href);
      }}
      {...props}
    >
      {children}
    </Button>
  );
};
