/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { model } from 'dynamoose';
import { Model, ModelDefinition } from 'nestjs-dynamoose';

import { configDbPrefixLoader } from './config-db-prefix-loader';

export function dynamooseModel<M, K>(modelDefinition: ModelDefinition): Model<M, K> {
  const modelInstance = model(`${configDbPrefixLoader()}${modelDefinition.name}`, modelDefinition.schema, {
    ...(modelDefinition.options ?? {}),
    create: false,
  });

  if (modelDefinition.serializers) {
    Object.entries(modelDefinition.serializers).forEach(([key, value]) => {
      modelInstance.serializer.add(key, value);
    });
  }
  return modelInstance as any;
}
