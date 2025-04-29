/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { outpostConfig } from '../config/outpost-config.ts';
import { Dimension } from 'https://deno.land/x/aws_sdk@v3.32.0-1/client-cloudwatch/models/models_0.ts';
import { flatMapArrayPairCurried, flatMapArrayTripleCurried } from './array.ts';

const toDimensionCurried = (Name: string) => (Value: string) => ({ Name, Value });
const mapToDimension = (strings: string[], Name: string) => strings.map(toDimensionCurried(Name));
const accountDimensions = mapToDimension(outpostConfig.accountIds, 'Account');
const accountIdDimensions = mapToDimension(outpostConfig.accountIds, 'AccountId');
const instanceTypeDimensions = mapToDimension(outpostConfig.ec2Types, 'InstanceType');
const instanceFamilyDimensions = mapToDimension(outpostConfig.instanceFamilies, 'InstanceFamily');
const volumeTypeDimensions = mapToDimension(outpostConfig.volumeTypes, 'VolumeType');
const outpostDimensions = mapToDimension(outpostConfig.outpostIds, 'OutpostId');

const flatMapOutpost = flatMapArrayPairCurried(outpostDimensions);
export const outpost: Dimension[][] = [outpostDimensions];

export const outpostByAccountId: Dimension[][] = flatMapOutpost(accountIdDimensions);

export const outpostByInstanceType: Dimension[][] = flatMapOutpost(instanceTypeDimensions);

export const outpostByInstanceFamily: Dimension[][] = flatMapOutpost(instanceFamilyDimensions);

export const outpostByAccountByInstanceType: Dimension[][] =
  flatMapArrayTripleCurried(outpostDimensions)(accountDimensions)(instanceTypeDimensions);

export const outpostByVolumeType: Dimension[][] = flatMapOutpost(volumeTypeDimensions);
