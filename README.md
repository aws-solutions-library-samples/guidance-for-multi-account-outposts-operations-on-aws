# 1. Outposts

This Prototype targets challenges with sharing [AWS Outposts](https://aws.amazon.com/outposts/) with multiple Consumers. AWS Outposts is a family of fully managed solutions delivering AWS infrastructure and services on-premises or to an edge location for a consistent hybrid experience. Outposts solutions allow customers to extend and run native AWS services locally on premises, and is available in a variety of form factors, from 1U and 2U Outposts servers to 42U Outposts racks, and multiple rack deployments. Outposts support workloads and devices requiring low latency access to on-premises systems, local data processing, data residency, and application migration with local system interdependencies.

There are 3 key business objectives that this Prototype attempts to address

1. Enable Customers to setup and monitor Consumer accounts on the same Outpost.
2. Enable Customers to setup constraints and quotas per Consumer account to ensure a single Consumer does not use all of the capacity available for other Consumers on an Outpost.
3. Enable Customers to bill per Consumer account.

## 1.2. Installation

Please refer to the Customer Handover Document for usage and deployment details

## 1.3. Put Metrics Utility

Writes synthetic CloudWatch Metrics so that AWS Outpost Metrics may be simulated without a physical Outpost. [See](./scripts/put-metrics/README.md)

## 1.4. AWS SDK Tester

Allows AWS SDK to be tested rapidly from the terminal. [See](./scripts/aws-sdk-repl/README.md)
