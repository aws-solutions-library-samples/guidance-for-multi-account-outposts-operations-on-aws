/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  AlarmHelper,
  AlarmMeta,
  AlarmNameParts,
  AlarmPutData,
  cartesian,
  MetricName,
  MetricNS,
} from '@amzn/ee-alarm-helper';
import type { AccountResourceThreshold, ResourceCategory, ThresholdDatum } from '@amzn/ee-types';
import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ApiConfig } from '../../../config/api-config';
import { AccountResourceThresholdDto } from '../models/account-resource-threshold.dto';

@Injectable()
export class ResourcesThresholdService {
  private alarmHelper: AlarmHelper;
  constructor(
    @Optional() @Inject('ALARM_HELPER') alarmHelper: AlarmHelper,
    private readonly configService: ConfigService<ApiConfig>,
  ) {
    this.alarmHelper =
      alarmHelper ??
      new AlarmHelper({
        namespace: this.configService.getOrThrow('namespace'),
        outpostId: this.configService.getOrThrow('outpostId'),
      });
  }

  async putResourcesThresholds(data: AccountResourceThresholdDto) {
    const metricNameMap: { [key: string]: MetricName } = {
      EC2: 'UsedInstanceType_Count',
      S3: 'AccountUsedBytes',
      EBS: 'EBSVolumeTypeCapacityUtilizationGB',
    };
    const metricNSMap: { [key: string]: MetricNS } = {
      EC2: 'AWS/Outposts',
      S3: 'AWS/S3Outposts',
      EBS: 'AWS/Outposts',
    };
    const { id, resourceThresholds } = data;
    const putData: AlarmPutData[] = resourceThresholds.map(({ resourceCategory, resourceType, threshold }) => {
      const alarmNameParts: AlarmNameParts = {
        account: id,
        metricName: metricNameMap[resourceCategory as ResourceCategory],
        metricNS: metricNSMap[resourceCategory],
        resourcesType: resourceType,
      };
      return {
        alarmNameParts,
        ...threshold,
      };
    });

    await Promise.all(
      putData.map((alarmPutData: AlarmPutData) => this.alarmHelper.updateAlarmThresholds(alarmPutData)),
    );
  }

  async getResourcesThresholds(): Promise<AccountResourceThreshold[]> {
    const thresholdData = await Promise.all(
      this.alarmMeta.map(([account, metricNS, metricName, resourceCategory, resourcesType]) =>
        this.alarmMetaToThresholds({ account, metricNS, metricName, resourceCategory, resourcesType }),
      ),
    );
    const groupByAccount = thresholdData.reduce(
      (groupByAccount: { [key: string]: AccountResourceThreshold }, alarmTh) => {
        const [account, resourceCategory, resourceType, soft, hard] = alarmTh;
        groupByAccount[account] = groupByAccount[account] ?? { id: account, resourceThresholds: [] };
        const thresholds = groupByAccount[account].resourceThresholds;
        thresholds.push({
          threshold: { soft, hard },
          resourceCategory,
          resourceType,
        });
        return groupByAccount;
      },
      {},
    );
    return Object.values(groupByAccount);
  }

  private get accounts(): string[] {
    return ['Outpost', ...this.configService.getOrThrow('tenants')];
  }

  private get alarmMeta(): AlarmMeta[] {
    return [
      ...cartesian(
        this.accounts,
        ['AWS/Outposts' as MetricNS],
        ['UsedInstanceType_Count' as MetricName],
        ['EC2' as ResourceCategory],
        this.configService.getOrThrow<string[]>('instanceTypes'),
      ),
      ...cartesian(
        this.accounts,
        ['AWS/S3Outposts' as MetricNS],
        ['AccountUsedBytes' as MetricName],
        ['S3' as ResourceCategory],
        ['S3'],
      ),
      ...cartesian(
        ['Outpost'],
        ['AWS/Outposts' as MetricNS],
        ['EBSVolumeTypeCapacityUtilizationGB' as MetricName],
        ['EBS' as ResourceCategory],
        this.configService.getOrThrow<string[]>('volumeTypes'),
      ),
    ];
  }

  private async alarmMetaToThresholds({
    account,
    metricNS,
    metricName,
    resourceCategory,
    resourcesType,
  }: AlarmNameParts & {
    resourceCategory: ResourceCategory;
  }) {
    const { softAlarm, hardAlarm } = await this.alarmHelper.describeAlarm({
      account,
      metricNS,
      metricName,
      resourcesType,
    });
    return [account, resourceCategory, resourcesType, softAlarm.Threshold, hardAlarm.Threshold] as ThresholdDatum;
  }
}
