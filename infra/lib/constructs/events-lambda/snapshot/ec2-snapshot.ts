/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { EC2Client, InstanceStateName, paginateDescribeInstances } from '@aws-sdk/client-ec2';

import { ClientFactory } from '../../../utils/client-factory';
import { ResourceNames } from '../../../utils/resource-names';

const runningStates: string[] = [InstanceStateName.pending, InstanceStateName.running];

export async function createEc2Snapshot(props: { account: string; clientFactory: ClientFactory }) {
  const ec2 = await props.clientFactory.forTenantAccount(
    EC2Client,
    props.account,
    ResourceNames.lookupRoleName(props.clientFactory.namespace),
  );

  const instancesByType: Record<string, number> = {};

  for await (const page of paginateDescribeInstances(
    { client: ec2 },
    { Filters: [{ Name: 'instance-state-name', Values: runningStates }] },
  )) {
    for (const instance of page.Reservations?.flatMap((reservation) => reservation.Instances) ?? []) {
      const { InstanceType } = instance!;
      instancesByType[InstanceType!] = (instancesByType[InstanceType!] ?? 0) + 1;
    }
  }

  return instancesByType;
}
