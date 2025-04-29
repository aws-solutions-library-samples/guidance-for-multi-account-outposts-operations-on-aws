# 1. AWS SDK Tester

- [1. AWS SDK Tester](#1-aws-sdk-tester)
  - [1.1. Prerequisites](#11-prerequisites)
  - [1.2. Overview](#12-overview)
  - [1.3. Usage](#13-usage)
  - [1.4. Examples](#14-examples)
    - [1.4.1. Running with default `awsSdkFunction`](#141-running-with-default-awssdkfunction)

## 1.1. Prerequisites

- [Install Deno >= 1.27](https://deno.land/#installation)
- Add execute permissions to the utility

```zsh
chmod +x aws-sdk-tester.ts
```

- If using VSCode
  - Add `"deno.enable": true` to `.vscode/settings.json`

## 1.2. Overview

The utility allows AWS SDK to be tested rapidly from the terminal

## 1.3. Usage

- Replace the code within `awsSdkFunction` in [aws-sdk-function.ts](./aws-sdk-function.ts) with the AWS SDK to be run

- Open a terminal window and authenticate with AWS

- (Optional) to confirm that AWS authentication has been successful run `aws s3 ls`; this should return all buckets within your AWS account

- Run the utility

```zsh
./aws-sdk-tester.ts
```

## 1.4. Examples

### 1.4.1. Running with default `awsSdkFunction`

```zsh
./aws-sdk-tester.ts
Retrieving CloudWatch Metrics
Retrieved CloudWatch Metrics
{
  "$metadata": {
    "httpStatusCode": 200,
    "requestId": "03514dc6-393b-45e5-9c46-d0e3480656ef",
    "attempts": 1,
    "totalRetryDelay": 0
  },
  "MetricDataResults": [
    {
      "Id": "m5_2xlarge",
      "Label": "UsedInstanceType_Count",
      "Timestamps": [
        "2022-11-11T16:30:00.000Z"
      ],
      "Values": [
        8
      ],
      "StatusCode": "Complete"
    }
  ],
  "Messages": []
}
```
