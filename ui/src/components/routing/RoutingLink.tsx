/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useNavigate } from 'react-router-dom';
import Link, { LinkProps } from '@cloudscape-design/components/link';
import { useApplicationContext } from '../../context/ApplicationContext';
import { addPrefixToInternalLink } from '../../helpers/LinkHelpers';

export type RoutingLinkProps = Omit<LinkProps, 'onFollow'> & { href: string };

export const RoutingLink = ({ children, href, ...props }: RoutingLinkProps) => {
  const { websiteBasePath } = useApplicationContext();
  const navigate = useNavigate();

  return (
    <Link
      href={addPrefixToInternalLink(websiteBasePath, href)}
      onFollow={(event) => {
        event.preventDefault();
        navigate(href);
      }}
      {...props}
    >
      {children}
    </Link>
  );
};
