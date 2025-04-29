# 1. Put Metrics

- [1. Put Metrics](#1-put-metrics)
  - [1.1. Prerequisites](#11-prerequisites)
  - [1.2. Overview](#12-overview)
    - [1.2.1. Put Metrics Utility](#121-put-metrics-utility)
    - [1.2.2. Example](#122-example)
  - [1.3. Setup](#13-setup)
    - [1.3.1. Outpost](#131-outpost)
    - [1.3.2. Metrics](#132-metrics)
    - [1.3.3. Dates](#133-dates)
      - [1.3.3.1. Examples](#1331-examples)
        - [1.3.3.1.1. `{ daysAgo: 0, stepMinutes: 0 }`](#13311--daysago-0-stepminutes-0-)
        - [1.3.3.1.2. `{ daysAgo: 1, stepMinutes: 0 }`](#13312--daysago-1-stepminutes-0-)
        - [1.3.3.1.3. `{ daysAgo: 1, stepMinutes: 300 }`](#13313--daysago-1-stepminutes-300-)
  - [1.4. Usage](#14-usage)
    - [1.4.1. Running the utility](#141-running-the-utility)
    - [1.4.2. Flags](#142-flags)
    - [1.4.3. Example Output](#143-example-output)
  - [1.5. Testing](#15-testing)

## 1.1. Prerequisites

- [Install Deno >= 1.26](https://deno.land/#installation)
- If using VSCode
  - Add `"deno.enable": true` to `.vscode/settings.json`

## 1.2. Overview

### 1.2.1. Put Metrics Utility

The utility writes custom Amazon CloudWatch Metrics using configurations specifying

- The AWS Outpost for which CloudWatch Metrics are to be written
- The CloudWatch Metrics to write
- The range of dates over which to write CloudWatch Metrics, along with gap between each date in the defined range

- For every date within the range
  - For every CloudWatch Metric
    - For every possible combination of values for Dimensions
      - A CloudWatch Metric is written

### 1.2.2. Example

Given

- A range containing two dates
- Two CloudWatch Metrics, each including dimensions
  - `OutpostId`
  - `Account`
  - `InstanceType`
- An Outpost config containing
  - One Outpost ID
  - Two accounts
  - Three instance types

the number of CloudWatch Metrics generated will be the product of

- $2$ dates
- $2$ CloudWatch Metrics
- $1$ Outpost ID dimension
- $2$ Account dimensions
- $3$ Instance types

Total CloudWatch Metrics: $2 \cdot 2 \cdot 1 \cdot 2 \cdot 3 = 24$

Example CloudWatch Metrics

```json
{
  MetricName: "UsedInstanceType_Count",
  Value: 0.9579934205819081,
  Timestamp: 2022-10-21T11:50:04.079Z,
  Dimensions: [
    { Name: "OutpostId", Value: "op-655443" },
    { Name: "Account", Value: "1010101" },
    { Name: "InstanceType", Value: "m5.2xlarge" }
  ],
  Unit: "Count"
},
{
  MetricName: "UsedInstanceType_Count",
  Value: 0.3369305058510048,
  Timestamp: 2022-10-21T11:50:04.079Z,
  Dimensions: [
    { Name: "OutpostId", Value: "op-655443" },
    { Name: "Account", Value: "1010101" },
    { Name: "InstanceType", Value: "r5.xlarge" }
  ],
  Unit: "Count"
}
```

## 1.3. Setup

### 1.3.1. Outpost

[outpost-config.ts](./config/outpost-config.ts) specifies the Outpost for which the CloudWatch Metrics are to be written, including data such as

- EC2 instances families
- EBS volume types

### 1.3.2. Metrics

[metrics-config.ts](./config/metrics-config.ts) defines

- Maximum total CloudWatch Metrics to generate (to prevent accidental generation of large numbers of metrics)
- Properties of the CloudWatch Metrics to generate, including
  - Name
  - Unit
  - Timestamp
  - Minimum, Maximum, MinimumDelta and MaximumDelta
    - These are used to set Metric values
      - The earliest Metric value is selected randomly from the interval $[Minimum,Maximum]$
      - Set these both to the same value if a fixed rather than random value is required
      - Subsequent Metric values are set to the previous Metric value plus a delta selected randomly from the interval $[MinimumDelta,MaximumDelta]
  - Dimensions
    - Additional parameters required when writing the metric
    - Defined as an array of `Name`, `Value` pairs
    - For example
      - `[{ Name: "OutpostId", Value: "op-655443" }]`
      - `[{ Name: "OutpostId", Value: "op-655443" }, { Name: "Account", Value: "1010101" }]`
      - `[{ Name: "OutpostId", Value: "op-655443" }, { Name: "Account", Value: "1010101" }, { Name: "InstanceType", Value: "r5.xlarge" }]`
    - See
      - [Outposts Metrics](https://docs.aws.amazon.com/outposts/latest/userguide/outposts-cloudwatch-metrics.html#outposts-metrics)
      - [S3 Outposts Metrics](https://docs.aws.amazon.com/AmazonS3/latest/userguide/metrics-dimensions.html#s3-outposts-cloudwatch-metrics)

### 1.3.3. Dates

[dates-config.ts](./config/dates-config.ts) specifies the range of dates over which to write CloudWatch Metrics via

- `daysAgo`, the number of days ago to set the first time stamp; zero corresponds to now
- `stepMinutes`, the number of minutes between each time stamp; zero yields a singleton metric

#### 1.3.3.1. Examples

##### 1.3.3.1.1. `{ daysAgo: 0, stepMinutes: 0 }`

`[ 2022-10-21T15:18:03.762Z ]`

##### 1.3.3.1.2. `{ daysAgo: 1, stepMinutes: 0 }`

`[ 2022-10-20T15:19:03.712Z ]`

##### 1.3.3.1.3. `{ daysAgo: 1, stepMinutes: 300 }`

```json
[
  2022-10-20T15:20:02.360Z,
  2022-10-20T20:20:02.360Z,
  2022-10-21T01:20:02.360Z,
  2022-10-21T06:20:02.360Z,
  2022-10-21T11:20:02.360Z
]
```

## 1.4. Usage

### 1.4.1. Running the utility

```bash
./put-metrics.ts
```

### 1.4.2. Flags

- `--region` overrides the region defined [above](#131-outpost)
- `--write-metrics` writes the metrics to CloudWatch
  - By default the utility does a dry run
  - Ensure your AWS credentials have been configured within the terminal
- `--days-ago` and `--step-minutes` override the dates defined [above](#133-dates)

### 1.4.3. Example Output

```bash
./put-metrics.ts --region eu-west-2

Timestamps
Starting 1 day(s) ago in steps of 300 minute(s)
[
  2022-10-20T15:50:04.079Z,
  2022-10-20T20:50:04.079Z,
  2022-10-21T01:50:04.079Z,
  2022-10-21T06:50:04.079Z,
  2022-10-21T11:50:04.079Z
]

Metrics
[
  {
    Namespace: "AWS/Outposts",
    MetricData: [
      {
        MetricName: "UsedInstanceType_Count",
        Value: 0.7726853597912329,
        Timestamp: 2022-10-20T15:50:04.079Z,
        Dimensions: [
          { Name: "OutpostId", Value: "op-655443" },
          { Name: "Account", Value: "1010101" },
          { Name: "InstanceType", Value: "m5.2xlarge" }
        ],
        Unit: "Count"
      },
      {
        MetricName: "UsedInstanceType_Count",
        Value: 2.3111182353502517,
        Timestamp: 2022-10-20T15:50:04.079Z,
        Dimensions: [
          { Name: "OutpostId", Value: "op-655443" },
          { Name: "Account", Value: "1010101" },
          { Name: "InstanceType", Value: "r5.xlarge" }
        ],
        Unit: "Count"
      }
    ]
  },
  ...
]

Metrics were not written to CloudWatch; run with --write-metrics to write to CloudWatch
  Warning: metrics cannot be deleted after they have been written
```

## 1.5. Testing

To run all unit tests

```bash
deno test
```
