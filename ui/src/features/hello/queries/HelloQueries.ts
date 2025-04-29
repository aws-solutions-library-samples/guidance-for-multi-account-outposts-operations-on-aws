/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useQuery } from '@tanstack/react-query';
import { getHelloMessages } from '../api/HelloApi';
import { HelloMessage } from '../types/HelloInterface';

export const useGetHelloMessagesQuery = () =>
  useQuery<HelloMessage[], Error>({
    queryKey: ['hello'],
    queryFn: () => getHelloMessages(),
  });
