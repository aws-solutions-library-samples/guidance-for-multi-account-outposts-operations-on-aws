/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { IsBoolean, IsEmail, IsOptional, IsString, Length, Matches } from 'class-validator';
import type { Principal } from '../features/auth/principal';

const naturalNameRegex = /^[A-Za-z0-9 .-]+$/;
const naturalNameOrEmailRegex =
  /^[A-Za-z0-9-_.]+$|^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

export class User implements Principal {
  constructor(attr?: Partial<User>) {
    Object.assign(this, attr);
    Object.freeze(this);
  }

  @IsString()
  uid!: string;

  @IsBoolean()
  enabled!: boolean;

  @IsEmail()
  email!: string;

  @Length(1, 500)
  @Matches(naturalNameRegex)
  firstName!: string;

  @Length(1, 500)
  @Matches(naturalNameRegex)
  lastName!: string;

  @Length(3, 300)
  @Matches(naturalNameOrEmailRegex)
  username!: string;

  @IsString({ each: true })
  userRoles!: string[];

  uuid?: string;

  @IsOptional()
  claims?: Record<string, string>;
}
