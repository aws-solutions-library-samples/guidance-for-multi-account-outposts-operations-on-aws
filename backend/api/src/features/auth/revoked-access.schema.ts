/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Schema } from 'dynamoose';
import type { ModelDefinition } from 'nestjs-dynamoose';

export interface RevokedAccessKey {
  username: string;
  sig: string;
}

export interface RevokedAccess extends RevokedAccessKey {
  ttl: number;
}

export const RevokedAccessModelDefinition: ModelDefinition = {
  name: 'RevokedAccess',
  schema: new Schema(
    {
      username: {
        type: String,
        hashKey: true,
      },
      sig: {
        type: String,
        rangeKey: true,
      },
      ttl: {
        type: Number,
      },
    },
    {
      saveUnknown: false,
      timestamps: true,
    },
  ),
  options: {
    create: false,
  },
};
