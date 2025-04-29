/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/* eslint-disable no-console */
import { CloudFormation } from '@aws-sdk/client-cloudformation';
import { defaultProvider } from '@aws-sdk/credential-provider-node';
import chalk from 'chalk';
import Table from 'cli-table3';

export interface LiteralOutput {
  value: string;
  description: string;
}

export interface CfnOutput {
  stackName: string;
  variableName: string;
  description: string;
  mapReturnedValue?: (value: string) => string;
}

export type Output = LiteralOutput | CfnOutput;

export interface OutputResult {
  description: string;
  value: string;
}

const isLiteralOutput = (output: Output): output is LiteralOutput => !!(output as LiteralOutput).value;

export async function displayCfnOutputs(props: { awsRegion: string; awsProfile: string; outputs: Output[] }) {
  const cfn = getCfnClient(props.awsProfile, props.awsRegion);

  const resolvedValues: OutputResult[] = await Promise.all(
    props.outputs.map(async (output) => {
      let value: string;
      if (isLiteralOutput(output)) {
        value = chalk.greenBright(output.value);
      } else {
        const mapReturnedValue = output.mapReturnedValue ?? ((value) => value);
        try {
          const stackInfo = await cfn.describeStacks({
            StackName: output.stackName,
          });
          const stackOutput = stackInfo.Stacks![0].Outputs?.find(
            (stackResult) => stackResult.OutputKey === output.variableName,
          );
          if (stackOutput) {
            value = chalk.greenBright(mapReturnedValue(stackOutput.OutputValue!));
          } else {
            value =
              chalk.yellow(`Stack output not found [`) +
              chalk.blueBright(`${output.stackName}.${output.variableName}`) +
              chalk.yellow(`]`);
          }
        } catch {
          value =
            chalk.red(`Error trying to get CFN Output from [`) +
            chalk.blueBright(`${output.stackName}.${output.variableName}`) +
            chalk.red(`]`);
        }
      }
      return {
        ...output,
        value,
      };
    }),
  );

  const result = resolvedValues.reduce((prev, curr) => ({ ...prev, [curr.description]: curr.value }), {});
  renderTable(result);
}

function getCfnClient(profile: string, region: string) {
  return new CloudFormation({
    region,
    credentials: defaultProvider({ profile }),
  });
}

export function renderTable(data: Record<string, string>) {
  const table = new Table({
    chars: { 'mid': '', 'left-mid': '', 'mid-mid': '', 'right-mid': '' },
  });
  table.push(...Object.entries(data));

  console.log(table.toString());
}
