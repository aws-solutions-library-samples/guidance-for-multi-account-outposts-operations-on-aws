/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ApplicationConfig } from '@amzn/ee-config';
import { Stack } from 'aws-cdk-lib';
import {
  Alarm,
  AlarmWidget,
  ComparisonOperator,
  Dashboard,
  DimensionsMap,
  GaugeWidget,
  GaugeWidgetProps,
  GraphWidget,
  GraphWidgetProps,
  MathExpression,
  Metric,
  SingleValueWidget,
  SingleValueWidgetProps,
  YAxisProps,
} from 'aws-cdk-lib/aws-cloudwatch';
import { IConstruct } from 'constructs';
import { MetricNameLabel, MetricNamesUnits, metricsWithLabels, metricsWithUnits } from '../config/metrics';
import { appendAwsServiceIds, toAccountAliasCurried } from '../utils/account-utils';
import {
  maximumWidthSingleRowHeight,
  oneThirdWidthSingleRowHeight,
  singleRowHeight,
  threeQuarterWidth,
} from '../utils/metric-utils';
import { toAlphanumericLabel } from '../utils/string-utils';

const monthAsMinutes = 60 * 24 * 31;
const defaultOutpostTotalS3Bytes = 50_000_000_000_000;

const createYAxisPropsWithoutUnits = (label?: string): YAxisProps => ({
  label,
  showUnits: false,
});

const constructGraphWidget = (graphWidgetProps: GraphWidgetProps) => new GraphWidget(graphWidgetProps);
const constructGaugeWidget = (gaugeWidgetProps: GaugeWidgetProps) => new GaugeWidget(gaugeWidgetProps);
const constructSingleValueWidget = (singleValueWidgetProps: SingleValueWidgetProps) =>
  new SingleValueWidget(singleValueWidgetProps);

const toMetrics = (props: {
  namespace: string;
  metricName: string;
  dimensionsMaps: DimensionsMap[];
  label?: string;
  statistic?: string;
}): Metric[] =>
  props.dimensionsMaps
    .map((dimensionsMap) => ({
      ...props,
      dimensionsMap,
    }))
    .map((metricProps) => new Metric(metricProps));

const toUsingMetrics = <T extends Metric | MathExpression>(metricOrMathExpressionArray: T[]): Record<string, T> =>
  metricOrMathExpressionArray
    .map((metricOrMathExpression: T, index: number) => ({
      [metricOrMathExpression.label ?? index]: metricOrMathExpression,
    }))
    .reduce((previous, current) => ({ ...previous, ...current }));

const ebsGraphAndSingleValueWidgets = (volumeTypes: string[], OutpostId: string): (GraphWidget | SingleValueWidget)[] =>
  volumeTypes.flatMap((VolumeType) => {
    const graphWidgets = metricsWithUnits.ebsMetrics
      .map((ebsMetric: MetricNamesUnits) => ({
        title: `EBS ${VolumeType} (${ebsMetric.units})`,
        stacked: true,
        left: ebsMetric.metricNames.flatMap((metricName: string) =>
          toMetrics({
            namespace: 'AWS/Outposts',
            metricName,
            dimensionsMaps: [{ OutpostId, VolumeType }],
          }),
        ),
        ...oneThirdWidthSingleRowHeight,
      }))
      .map(constructGraphWidget);
    const ebsVolumeTypeCapacityUtilizationGBLabel = `ebsvolumetype${VolumeType}capacityutilizationgb`;
    const [ebsVolumeTypeCapacityUtilizationGBMetric] = toMetrics({
      namespace: 'AWS/Outposts',
      metricName: 'EBSVolumeTypeCapacityUtilizationGB',
      dimensionsMaps: [{ OutpostId, VolumeType }],
      label: ebsVolumeTypeCapacityUtilizationGBLabel,
    });
    const utilizationRateOfChangeWidget = constructSingleValueWidget({
      title: `EBS ${VolumeType} Utilization Rate of Change (GB per 5 Minutes)`,
      sparkline: true,
      metrics: [
        new MathExpression({
          expression: `300 * RATE(${ebsVolumeTypeCapacityUtilizationGBLabel})`,
          usingMetrics: {
            [ebsVolumeTypeCapacityUtilizationGBLabel]: ebsVolumeTypeCapacityUtilizationGBMetric,
          },
          label: VolumeType,
        }),
      ],
      ...oneThirdWidthSingleRowHeight,
    });
    return [...graphWidgets, utilizationRateOfChangeWidget];
  });

const ec2CapacityAvailabilitySingleValueWidgetProps = (
  ec2Types: string[],
  OutpostId: string,
): SingleValueWidgetProps[] =>
  metricsWithLabels.ec2CapacityAvailabilityMetrics.map((props: MetricNameLabel) => ({
    title: 'EC2 Type Availability',
    sparkline: true,
    metrics: toMetrics({
      namespace: 'AWS/Outposts',
      metricName: props.metricName,
      dimensionsMaps: ec2Types.map((InstanceType: string) => ({
        OutpostId,
        InstanceType,
      })),
    }),
    ...maximumWidthSingleRowHeight,
  }));

const ec2CapacityRateOfChangeSingleValueWidgetProps = (
  ec2Types: string[],
  OutpostId: string,
  Account?: string | undefined,
): SingleValueWidgetProps[] =>
  metricsWithLabels.ec2UsedTypeMetrics.map((props: MetricNameLabel) => {
    const ec2TypeMetrics = ec2Types.flatMap((InstanceType: string) => {
      const ec2MetricLabel = `ec2${InstanceType}${props.metricName}`.replaceAll(/[.| |-]/g, '');
      const [ec2Metric] = toMetrics({
        namespace: 'AWS/Outposts',
        metricName: props.metricName,
        dimensionsMaps: Account ? [{ OutpostId, InstanceType, Account }] : [{ OutpostId, InstanceType }],
        label: ec2MetricLabel,
      });
      return new MathExpression({
        expression: `300 * RATE(${ec2MetricLabel})`,
        usingMetrics: {
          [ec2MetricLabel]: ec2Metric,
        },
        label: InstanceType,
      });
    });
    return {
      title: 'EC2 Type Rate of Change (Count per 5 Minutes)',
      sparkline: true,
      metrics: ec2TypeMetrics,
      ...maximumWidthSingleRowHeight,
    };
  });

const ec2GraphWidgetProps = (instanceFamilies: string[], ec2Types: string[], OutpostId: string): GraphWidgetProps[] => [
  ...instanceFamilies.flatMap((InstanceFamily) =>
    metricsWithUnits.ec2FamilyMetrics.map((ec2FamilyMetric: MetricNamesUnits) => ({
      title: `EC2 Family ${InstanceFamily} (${ec2FamilyMetric.units})`,
      stacked: true,
      left: ec2FamilyMetric.metricNames.flatMap((metricName: string) =>
        toMetrics({
          namespace: 'AWS/Outposts',
          metricName,
          dimensionsMaps: [{ OutpostId, InstanceFamily }],
        }),
      ),
    })),
  ),
  ...ec2Types.flatMap((InstanceType: string) =>
    metricsWithUnits.ec2TypeMetrics.map((ec2TypeMetric: MetricNamesUnits) => ({
      title: `EC2 Type ${InstanceType} (${ec2TypeMetric.units})`,
      stacked: true,
      left: ec2TypeMetric.metricNames.flatMap((metricName: string) =>
        toMetrics({
          namespace: 'AWS/Outposts',
          metricName,
          dimensionsMaps: [{ OutpostId, InstanceType }],
        }),
      ),
    })),
  ),
];

const ec2TypesAccountsProps = (
  accountIds: string[],
  ec2Types: string[],
  OutpostId: string,
  toAccountAlias: (accountId: string) => string,
): GraphWidgetProps[] =>
  ec2Types.flatMap((InstanceType: string) => ({
    title: `EC2 Type ${InstanceType} (Count)`,
    stacked: true,
    left: [
      ...toMetrics({
        namespace: 'AWS/Outposts',
        metricName: 'AvailableInstanceType_Count',
        dimensionsMaps: [{ OutpostId, InstanceType }],
      }),
      ...appendAwsServiceIds(accountIds).flatMap((Account: string) =>
        toMetrics({
          namespace: 'AWS/Outposts',
          metricName: 'UsedInstanceType_Count',
          dimensionsMaps: [{ OutpostId, InstanceType, Account }],
          label: `${toAccountAlias(Account)} UsedInstanceType_Count`,
        }),
      ),
    ],
  }));

type GaugeWidgetPropsAndOutpostIdAccountId = GaugeWidgetProps & {
  OutpostIdAccountId: {
    OutpostId: string;
    AccountId: string;
  };
};

const accountsEc2TypesProps = (
  accountIds: string[],
  ec2Types: string[],
  OutpostId: string,
  toAccountAlias: (accountId: string) => string,
): GaugeWidgetPropsAndOutpostIdAccountId[] =>
  accountIds.flatMap((Account: string) => {
    const ec2TypeMathExpressions = ec2Types.flatMap((InstanceType, index) => {
      const [metric] = toMetrics({
        namespace: 'AWS/Outposts',
        metricName: 'UsedInstanceType_Count',
        dimensionsMaps: [{ OutpostId, InstanceType, Account }],
        label: `${toAccountAlias(Account)}${InstanceType}usedInstanceTypeCount`.replaceAll(/[.| |-]/g, ''),
      });
      const metricKey = metric.label ?? index;
      return [
        new MathExpression({
          expression: `5 * RUNNING_SUM(${metricKey})`,
          usingMetrics: { [metricKey]: metric },
          label: InstanceType.replaceAll('.', ''),
        }),
      ];
    });
    const usingMetrics = toUsingMetrics(ec2TypeMathExpressions);
    return {
      title: `${toAccountAlias(Account)} Instance Usage Minutes`,
      metrics: [
        new MathExpression({
          expression: Object.keys(usingMetrics).join('+'),
          usingMetrics,
          label: 'Total',
        }),
        ...ec2TypeMathExpressions,
      ],
      leftYAxis: { min: 0, max: monthAsMinutes },
      width: 20,
      height: singleRowHeight,
      OutpostIdAccountId: {
        OutpostId,
        AccountId: Account,
      },
    };
  });

const s3BytesMetricGraphWidgetProps = (
  accountIds: string[],
  OutpostId: string,
  includeOutpostMetrics: boolean,
  toAccountAlias: (accountId: string) => string,
): GraphWidgetProps[] => {
  const outpostS3Metrics = includeOutpostMetrics ? [{ metricName: 'OutpostFreeBytes' }] : [];
  return [
    {
      title: 'S3 (Bytes)',
      stacked: true,
      left: [
        ...outpostS3Metrics.flatMap((props: MetricNameLabel) =>
          toMetrics({
            namespace: 'AWS/S3Outposts',
            metricName: props.metricName,
            dimensionsMaps: [{ OutpostId }],
            label: 'OutpostAvailabilityBytes',
          }),
        ),
        ...metricsWithLabels.accountS3Metrics.flatMap((props: MetricNameLabel) =>
          accountIds.flatMap((AccountId: string) =>
            toMetrics({
              namespace: 'AWS/S3Outposts',
              metricName: props.metricName,
              dimensionsMaps: [{ AccountId, OutpostId }],
              label: `${toAccountAlias(AccountId)} UtilizationBytes`,
            }),
          ),
        ),
      ],
      ...oneThirdWidthSingleRowHeight,
    },
  ];
};

const s3MetricGraphWidgetProps = (
  accountIds: string[],
  OutpostId: string,
  includeOutpostMetrics: boolean,
  toAccountAlias: (accountId: string) => string,
): GraphWidgetProps[] => {
  const outpostTotalBytesMetricLabel = 'outposttotalbytes';
  const [outpostTotalBytesMetric] = toMetrics({
    namespace: 'AWS/S3Outposts',
    metricName: 'OutpostTotalBytes',
    dimensionsMaps: [{ OutpostId }],
    label: outpostTotalBytesMetricLabel,
  });
  const outpostFreeBytesMetricLabel = 'outpostfreebytes';
  const [outpostFreeBytesMetric] = toMetrics({
    namespace: 'AWS/S3Outposts',
    metricName: 'OutpostFreeBytes',
    dimensionsMaps: [{ OutpostId }],
    label: outpostFreeBytesMetricLabel,
  });
  const outpostAvailabilityExpression = includeOutpostMetrics
    ? [
        new MathExpression({
          expression: `100 * ${outpostFreeBytesMetricLabel} / ${outpostTotalBytesMetricLabel}`,
          usingMetrics: {
            [outpostFreeBytesMetricLabel]: outpostFreeBytesMetric,
            [outpostTotalBytesMetricLabel]: outpostTotalBytesMetric,
          },
          label: 'OutpostAvailability',
        }),
      ]
    : [];
  return [
    {
      title: 'S3 (%)',
      stacked: true,
      left: [
        ...outpostAvailabilityExpression,
        ...metricsWithLabels.accountS3Metrics.flatMap((props: MetricNameLabel) =>
          accountIds.flatMap((AccountId: string) => {
            const accountUtilizationBytesMetricLabel = `account${AccountId}utilization`;
            const [accountMetric] = toMetrics({
              namespace: 'AWS/S3Outposts',
              metricName: props.metricName,
              dimensionsMaps: [{ AccountId, OutpostId }],
              label: accountUtilizationBytesMetricLabel,
            });
            return new MathExpression({
              expression: `100 * ${accountUtilizationBytesMetricLabel} / ${outpostTotalBytesMetricLabel}`,
              usingMetrics: {
                [outpostTotalBytesMetricLabel]: outpostTotalBytesMetric,
                [accountUtilizationBytesMetricLabel]: accountMetric,
              },
              label: `${toAccountAlias(AccountId)} Utilization`,
            });
          }),
        ),
      ],
      leftYAxis: createYAxisPropsWithoutUnits('Percent'),
      ...oneThirdWidthSingleRowHeight,
    },
  ];
};

const s3UtilizationRateOfChangeGraphWidgetProps = (
  accountIds: string[],
  OutpostId: string,
  includeOutpostMetrics: boolean,
): SingleValueWidgetProps[] => {
  const outpostTotalBytesMetricLabel = 'outposttotalbytes';
  const [outpostTotalBytesMetric] = toMetrics({
    namespace: 'AWS/S3Outposts',
    metricName: 'OutpostTotalBytes',
    dimensionsMaps: [{ OutpostId }],
    label: outpostTotalBytesMetricLabel,
  });
  const outpostFreeBytesMetricLabel = 'outpostfreebytes';
  const [outpostFreeBytesMetric] = toMetrics({
    namespace: 'AWS/S3Outposts',
    metricName: 'OutpostFreeBytes',
    dimensionsMaps: [{ OutpostId }],
    label: outpostFreeBytesMetricLabel,
  });
  const outpostUsedBytesMathExpressionLabel = 'outpostusedbytes';
  const outpostUsedBytesMathExpression = new MathExpression({
    expression: [outpostTotalBytesMetricLabel, outpostFreeBytesMetricLabel].join('-'),
    usingMetrics: {
      [outpostFreeBytesMetricLabel]: outpostFreeBytesMetric,
      [outpostTotalBytesMetricLabel]: outpostTotalBytesMetric,
    },
    label: outpostUsedBytesMathExpressionLabel,
  });
  const outpostAvailabilityExpression = includeOutpostMetrics
    ? [
        new MathExpression({
          expression: `300 * RATE(${outpostUsedBytesMathExpression})`,
          usingMetrics: {
            [outpostUsedBytesMathExpressionLabel]: outpostUsedBytesMathExpression,
          },
          label: 'S3',
        }),
      ]
    : accountIds.flatMap((AccountId: string) => {
        const accountUsedBytesMetricLabel = `account${AccountId}usedbytes`;
        const [accountUsedBytesMetric] = toMetrics({
          namespace: 'AWS/S3Outposts',
          metricName: 'AccountUsedBytes',
          dimensionsMaps: [{ AccountId, OutpostId }],
          label: accountUsedBytesMetricLabel,
        });
        return new MathExpression({
          expression: `300 * RATE(${accountUsedBytesMetric})`,
          usingMetrics: {
            [accountUsedBytesMetricLabel]: accountUsedBytesMetric,
          },
          label: 'S3',
        });
      });
  return [
    {
      title: 'S3 Utilization Rate of Change (Bytes per 5 Minutes)',
      sparkline: true,
      metrics: outpostAvailabilityExpression,
      ...oneThirdWidthSingleRowHeight,
    },
  ];
};

const ec2UsedInstanceTypeGhostCountGraphWidgetProps = (
  accountIds: string[],
  ec2Types: string[],
  OutpostId: string,
): SingleValueWidgetProps[] =>
  metricsWithLabels.ec2GhostMetrics.map((props: MetricNameLabel) => {
    const namespace = 'AWS/Outposts';
    return {
      title: 'EC2 Type Used by Ghost Services (Count)',
      sparkline: true,
      metrics: ec2Types.map((InstanceType: string) => {
        const outpostInstanceDimension = { OutpostId, InstanceType };
        const outpostMetrics = toMetrics({
          namespace,
          metricName: props.metricName,
          dimensionsMaps: [outpostInstanceDimension],
          label: toAlphanumericLabel(outpostInstanceDimension),
          statistic: 'Maximum',
        });
        const accountMetrics = appendAwsServiceIds(accountIds).flatMap((Account: string) => {
          const outpostAccountInstanceDimensions = { ...outpostInstanceDimension, Account };
          return toMetrics({
            namespace,
            metricName: props.metricName,
            dimensionsMaps: [outpostAccountInstanceDimensions],
            label: toAlphanumericLabel(outpostAccountInstanceDimensions),
            statistic: 'Maximum',
          });
        });
        const usingMetrics = toUsingMetrics([...outpostMetrics, ...accountMetrics]);
        return new MathExpression({
          expression: Object.keys(usingMetrics).join('-'),
          usingMetrics,
          label: InstanceType,
        });
      }),
      ...maximumWidthSingleRowHeight,
    };
  });

const ec2UsedInstanceTypeCountGraphWidgetProps = (
  accountIds: string[],
  ec2Types: string[],
  OutpostId: string,
  includeOutpostMetrics: boolean,
  toAccountAlias: (accountId: string) => string,
): GraphWidgetProps[] =>
  metricsWithLabels.ec2UsedTypeMetrics.map((props: MetricNameLabel) => {
    const accountAndServiceIds = includeOutpostMetrics ? appendAwsServiceIds(accountIds) : accountIds;
    return {
      title: 'EC2',
      stacked: true,
      left: accountAndServiceIds.flatMap((Account: string) =>
        ec2Types.flatMap((InstanceType: string) =>
          toMetrics({
            namespace: 'AWS/Outposts',
            metricName: props.metricName,
            dimensionsMaps: [{ Account, OutpostId, InstanceType }],
            label: `${toAccountAlias(Account)} ${InstanceType}`,
          }),
        ),
      ),
      leftYAxis: createYAxisPropsWithoutUnits('Type Used by Account (Count)'),
      ...maximumWidthSingleRowHeight,
    };
  });

export interface DashboardsStackProps {
  config: ApplicationConfig;
}

export class DashboardsStack extends Stack {
  constructor(scope: IConstruct, id: string, props: DashboardsStackProps) {
    super(scope, id, {
      description: 'Outpost Dashboards',
    });

    const { outpostConfig } = props.config;

    if (!outpostConfig) {
      throw new Error('Configure the outpost settings before deploying the dashboard!');
    }

    const toAccountAlias = toAccountAliasCurried(outpostConfig.accountIds);

    const connectivityRow = [
      new AlarmWidget({
        alarm: new Alarm(this, 'Connected Alarm', {
          metric: new Metric({ namespace: 'AWS/Outposts', metricName: 'ConnectedStatus' }),
          threshold: 1,
          evaluationPeriods: 1,
          comparisonOperator: ComparisonOperator.LESS_THAN_THRESHOLD,
        }),
        width: threeQuarterWidth,
      }),
      new GaugeWidget({
        title: 'Outpost Connectivity',
        metrics: toMetrics({
          namespace: 'AWS/Outposts',
          metricName: 'ConnectedStatus',
          dimensionsMaps: [{ OutpostId: outpostConfig.outpostId }],
        }),
        leftYAxis: { min: 0, max: 1 },
      }),
    ];
    const s3Row = [
      ...[
        ...s3MetricGraphWidgetProps(outpostConfig.accountIds, outpostConfig.outpostId, true, toAccountAlias),
        ...s3BytesMetricGraphWidgetProps(outpostConfig.accountIds, outpostConfig.outpostId, true, toAccountAlias),
      ].map(constructGraphWidget),
      ...s3UtilizationRateOfChangeGraphWidgetProps(outpostConfig.accountIds, outpostConfig.outpostId, true).map(
        constructSingleValueWidget,
      ),
    ];
    const ebsRows = ebsGraphAndSingleValueWidgets(outpostConfig.volumeTypes, outpostConfig.outpostId);
    const ec2SingleValueWidgetRows = [
      ...ec2CapacityAvailabilitySingleValueWidgetProps(outpostConfig.ec2Types, outpostConfig.outpostId),
      ...ec2CapacityRateOfChangeSingleValueWidgetProps(outpostConfig.ec2Types, outpostConfig.outpostId),
      ...ec2UsedInstanceTypeGhostCountGraphWidgetProps(
        outpostConfig.accountIds,
        outpostConfig.ec2Types,
        outpostConfig.outpostId,
      ),
    ].map(constructSingleValueWidget);
    const ec2GraphWidgetRows = [
      ...ec2GraphWidgetProps(outpostConfig.instanceFamilies, outpostConfig.ec2Types, outpostConfig.outpostId),
      ...ec2UsedInstanceTypeCountGraphWidgetProps(
        outpostConfig.accountIds,
        outpostConfig.ec2Types,
        outpostConfig.outpostId,
        true,
        toAccountAlias,
      ),
      ...ec2TypesAccountsProps(
        outpostConfig.accountIds,
        outpostConfig.ec2Types,
        outpostConfig.outpostId,
        toAccountAlias,
      ),
    ].map(constructGraphWidget);
    const accountRows = accountsEc2TypesProps(
      outpostConfig.accountIds,
      outpostConfig.ec2Types,
      outpostConfig.outpostId,
      toAccountAlias,
    )
      .flatMap((ec2GaugeWidgetPropsAndOutpostIdAccountId: GaugeWidgetPropsAndOutpostIdAccountId, index: number) => {
        const { AccountId, OutpostId } = ec2GaugeWidgetPropsAndOutpostIdAccountId.OutpostIdAccountId;
        const [metric] = toMetrics({
          namespace: 'AWS/S3Outposts',
          metricName: 'AccountUsedBytes',
          dimensionsMaps: [{ AccountId, OutpostId }],
          label: `${toAccountAlias(AccountId)}AccountUsedBytes`.replaceAll(/[.| |-]/g, ''),
        });
        const metricKey = metric.label ?? index;
        const s3GaugeWidgetProps = {
          title: `${toAccountAlias(AccountId)} S3 Usage Byte Minutes`,
          metrics: [
            new MathExpression({
              expression: `5 * RUNNING_SUM(${metricKey})`,
              usingMetrics: { [metricKey]: metric },
              label: 'Total',
            }),
          ],
          leftYAxis: {
            min: 0,
            max: monthAsMinutes * (props.config.outpostTotalS3Bytes ?? defaultOutpostTotalS3Bytes),
          },
          width: 4,
          height: singleRowHeight,
        };
        return [s3GaugeWidgetProps, ec2GaugeWidgetPropsAndOutpostIdAccountId];
      })
      .map(constructGaugeWidget);

    new Dashboard(this, 'Outpost Aggregated Dashboard', {
      dashboardName: `${props.config.namespace}-outpost-aggregated-dashboard`,
      widgets: [connectivityRow, s3Row, ebsRows, ec2SingleValueWidgetRows, ec2GraphWidgetRows, accountRows],
    });

    outpostConfig.accountIds.map((accountId: string) => {
      const accountEc2Rows = [
        ...ec2UsedInstanceTypeCountGraphWidgetProps(
          [accountId],
          outpostConfig.ec2Types,
          outpostConfig.outpostId,
          false,
          toAccountAlias,
        ),
      ].map(constructGraphWidget);
      const accountEc2SingleValueRows = ec2CapacityRateOfChangeSingleValueWidgetProps(
        outpostConfig.ec2Types,
        outpostConfig.outpostId,
        accountId,
      ).map(constructSingleValueWidget);
      const accountS3Row = [
        ...[
          ...s3BytesMetricGraphWidgetProps([accountId], outpostConfig.outpostId, false, toAccountAlias),
          ...s3MetricGraphWidgetProps([accountId], outpostConfig.outpostId, false, toAccountAlias),
        ].map(constructGraphWidget),
        ...s3UtilizationRateOfChangeGraphWidgetProps([accountId], outpostConfig.outpostId, false).map(
          constructSingleValueWidget,
        ),
      ];
      return new Dashboard(this, `Account ${accountId} Dashboard`, {
        dashboardName: `${props.config.namespace}-account-${accountId}-dashboard`,
        widgets: [accountEc2Rows, accountEc2SingleValueRows, accountS3Row],
      });
    });
  }
}
