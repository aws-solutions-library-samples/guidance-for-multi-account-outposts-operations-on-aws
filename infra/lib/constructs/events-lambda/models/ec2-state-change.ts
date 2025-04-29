/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { InstanceStateName } from '@aws-sdk/client-ec2';

export interface EC2InstanceStateChangeNotification {
  'version': string;
  'id': string;
  'detail-type': 'EC2 Instance State-change Notification';
  'source': 'aws.ec2';
  'account': string;
  'time': string; // "2022-11-07T13:54:20Z"
  'region': string;

  // ARNs of instances, mostly only one
  'resources': string[];
  'detail': {
    'instance-id': string;
    'state': InstanceStateName;
  };
}

export function isEc2InstanceStateNotification(
  notification: unknown,
): notification is EC2InstanceStateChangeNotification {
  return (
    (notification as EC2InstanceStateChangeNotification)['detail-type'] === 'EC2 Instance State-change Notification' &&
    (notification as EC2InstanceStateChangeNotification).source === 'aws.ec2'
  );
}
