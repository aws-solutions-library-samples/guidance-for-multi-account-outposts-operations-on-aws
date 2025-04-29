/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { describe, test } from '@jest/globals';
import { App, Stack } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';

import { LambdaBaseRole } from '../lambda-base-role';

describe('LambdaBaseRole', () => {
  test('Can be assumed by Lambda', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LambdaBaseRole(stack, 'TestLambdaBaseRole');

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::IAM::Role', {
      AssumeRolePolicyDocument: {
        Statement: [
          {
            Action: 'sts:AssumeRole',
            Effect: 'Allow',
            Principal: {
              Service: 'lambda.amazonaws.com',
            },
          },
        ],
      },
    });
  });

  test('No managed policies in non-VPC mode', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LambdaBaseRole(stack, 'TestLambdaBaseRole');

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::IAM::Role', {
      ManagedPolicyArns: Match.absent(),
    });
  });

  test('References the right managed policy in VPC mode', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LambdaBaseRole(stack, 'TestLambdaBaseRole', {
      forLambdaInVpc: true,
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::IAM::Role', {
      ManagedPolicyArns: [
        {
          'Fn::Join': ['', ['arn:', Match.anyValue(), ':iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole']],
        },
      ],
    });
  });

  test('Creates the right policies when no function name is given', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LambdaBaseRole(stack, 'TestLambdaBaseRole');

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::IAM::Role', {
      Policies: [
        {
          PolicyDocument: {
            Statement: [
              {
                Action: ['logs:CreateLogGroup', 'logs:CreateLogStream', 'logs:PutLogEvents'],
                Effect: 'Allow',
                Resource: [
                  {
                    'Fn::Join': [
                      '',
                      [
                        'arn:',
                        Match.anyValue(),
                        ':logs:',
                        Match.anyValue(),
                        ':',
                        Match.anyValue(),
                        ':log-group:/aws/lambda/*',
                      ],
                    ],
                  },
                  {
                    'Fn::Join': [
                      '',
                      [
                        'arn:',
                        Match.anyValue(),
                        ':logs:',
                        Match.anyValue(),
                        ':',
                        Match.anyValue(),
                        ':log-group:/aws/lambda/*:log-stream:*',
                      ],
                    ],
                  },
                ],
              },
            ],
          },
        },
      ],
    });
  });

  test('Creates the right policies when a function name is given', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LambdaBaseRole(stack, 'TestLambdaBaseRole', {
      functionName: 'testFunction',
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::IAM::Role', {
      Policies: [
        {
          PolicyDocument: {
            Statement: [
              {
                Action: ['logs:CreateLogGroup', 'logs:CreateLogStream', 'logs:PutLogEvents'],
                Effect: 'Allow',
                Resource: [
                  {
                    'Fn::Join': [
                      '',
                      [
                        'arn:',
                        Match.anyValue(),
                        ':logs:',
                        Match.anyValue(),
                        ':',
                        Match.anyValue(),
                        ':log-group:/aws/lambda/testFunction',
                      ],
                    ],
                  },
                  {
                    'Fn::Join': [
                      '',
                      [
                        'arn:',
                        Match.anyValue(),
                        ':logs:',
                        Match.anyValue(),
                        ':',
                        Match.anyValue(),
                        ':log-group:/aws/lambda/testFunction:log-stream:*',
                      ],
                    ],
                  },
                ],
              },
            ],
          },
        },
      ],
    });
  });

  test('Sets Role Name to blank if not specified', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LambdaBaseRole(stack, 'TestLambdaBaseRole', {});

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::IAM::Role', {
      RoleName: Match.absent(),
    });
  });

  test('Sets Role Name when specified', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    new LambdaBaseRole(stack, 'TestLambdaBaseRole', {
      roleName: 'testRoleName',
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::IAM::Role', {
      RoleName: 'testRoleName',
    });
  });
});
