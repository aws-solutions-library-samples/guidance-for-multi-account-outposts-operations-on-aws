/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Injectable } from '@nestjs/common';

import { User } from '../../models/user';
import { Principal } from '../auth/principal';

export interface UserInfoProps {
  token: string;
  principal: Principal;
}

@Injectable()
export class UserManagerService {
  async getUser(props: UserInfoProps): Promise<User> {
    return new User({
      ...props.principal,
    });
  }
}
