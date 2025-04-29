/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import {
  AdminCreateUserCommandInput,
  AdminCreateUserResponse,
  AdminInitiateAuthResponse,
  CognitoIdentityProvider,
  ResourceNotFoundException,
  UserNotFoundException,
} from '@aws-sdk/client-cognito-identity-provider';
import { defaultProvider } from '@aws-sdk/credential-provider-node';
import crypto from 'crypto';

import { generatePassword } from '../../helpers/generate-password';

interface User {
  userRoles: string[];
  email: string;
  firstName: string;
  lastName: string;
  username?: string | null;
  customAttributes?: { [key: string]: string }[];
}

/**
 * An internal helper for the CognitoSessionFactory
 *
 * @private
 */
export class CognitoUserPools {
  private sdk: CognitoIdentityProvider;
  private userPoolId: string;
  private appClientId: string;

  constructor(props: { awsRegion: string; awsProfile: string; userPoolId: string; appClientId: string }) {
    this.sdk = new CognitoIdentityProvider({
      region: props.awsRegion,
      credentials: defaultProvider({ profile: props.awsProfile }),
    });
    this.userPoolId = props.userPoolId;
    this.appClientId = props.appClientId;
  }

  async createUser({
    user: { userRoles, email, firstName, lastName, username = null, customAttributes },
  }: {
    user: User;
  }) {
    // Create a new, random password for the user
    const password = generatePassword();

    // Create user in Cognito
    let createUserResp: AdminCreateUserResponse;
    try {
      const userToCreate: AdminCreateUserCommandInput = {
        UserPoolId: this.userPoolId,
        Username: username ?? email,
        TemporaryPassword: password,
        MessageAction: 'SUPPRESS', // Don't send invite email with temp password to new user
        UserAttributes: [
          {
            Name: 'email',
            Value: email,
          },
          {
            Name: 'given_name',
            Value: firstName,
          },
          {
            Name: 'family_name',
            Value: lastName,
          },
        ],
      };
      if (customAttributes) {
        customAttributes.forEach((attribute) => {
          const key = Object.keys(attribute)[0];
          userToCreate.UserAttributes!.push({ Name: key, Value: attribute[key] });
        });
      }

      createUserResp = await this.sdk.adminCreateUser(userToCreate);

      await this.ensureGroupsForUserRoles({ userRoles });

      for (const userRole of userRoles) {
        await this.sdk.adminAddUserToGroup({
          UserPoolId: this.userPoolId,
          Username: username ?? email,
          GroupName: toCognitoRoleGroupName(userRole),
        });
      }
    } catch (error) {
      throw new Error(`Error encountered creating user with email "${email}": ${(error as Error)?.message ?? error}`);
    }
    const userId = createUserResp?.User?.Username;

    return { userId, password };
  }

  getUser({ username }: { username: string }) {
    return this.sdk.adminGetUser({ UserPoolId: this.userPoolId, Username: username });
  }

  async deleteUser({ username }: { username: string }) {
    try {
      await this.sdk.adminDeleteUser({
        UserPoolId: this.userPoolId,
        Username: username,
      });
    } catch (error) {
      if (error instanceof UserNotFoundException) {
        // Duplicate deletes may happen. Ignoring...
      } else {
        throw new Error(
          `Error encountered deleting user with username "${username}": ${(error as Error).message ?? error}`,
        );
      }
    }
  }

  async authenticate({ username, password }: { username: string; password: string }) {
    // Get app client secret
    const describeClientResp = await this.sdk.describeUserPoolClient({
      UserPoolId: this.userPoolId,
      ClientId: this.appClientId,
    });

    const appClientSecret = describeClientResp.UserPoolClient?.ClientSecret;

    // Build secret hash from app client secret
    const message = Buffer.from(username + this.appClientId, 'utf-8');
    const key = Buffer.from(appClientSecret!, 'utf-8');
    const secretHash = crypto.createHmac('sha256', key).update(message).digest('base64');

    // Authenticate user
    let authResponse: AdminInitiateAuthResponse;
    try {
      authResponse = await this.sdk.adminInitiateAuth({
        AuthFlow: 'ADMIN_NO_SRP_AUTH',
        UserPoolId: this.userPoolId,
        ClientId: this.appClientId,
        AuthParameters: {
          USERNAME: username,
          PASSWORD: password,
          SECRET_HASH: secretHash,
        },
      });

      // If this is the first time the user has authenticated, respond to NEW_PASSWORD_REQUIRED request by "resetting"
      // the password to the same password already used
      if (authResponse.ChallengeName === 'NEW_PASSWORD_REQUIRED') {
        authResponse = await this.sdk.adminRespondToAuthChallenge({
          ChallengeName: 'NEW_PASSWORD_REQUIRED',
          UserPoolId: this.userPoolId,
          ClientId: this.appClientId,
          ChallengeResponses: {
            USERNAME: username,
            NEW_PASSWORD: password,
            SECRET_HASH: secretHash,
          },
          Session: authResponse.Session,
        });
      }
    } catch (error) {
      throw new Error(`Failed to authenticate user "${username}": ${(error as Error).message ?? error}`);
    }

    // Confirm we actually got a token from the authentication process
    const token = authResponse.AuthenticationResult?.AccessToken;
    if (!token) {
      throw new Error(`Failed to get token for user "${username}"`);
    }

    return token;
  }

  async ensureGroupsForUserRoles({ userRoles }: { userRoles: string[] }) {
    for (const userRole of userRoles) {
      const groupName = toCognitoRoleGroupName(userRole);
      let groupExists = false;
      try {
        await this.sdk.getGroup({ UserPoolId: this.userPoolId, GroupName: groupName });
        groupExists = true;
      } catch (e) {
        // ResourceNotFoundException is expected for a group that we've not created yet
        if (!(e instanceof ResourceNotFoundException)) {
          throw e;
        }
      }

      if (!groupExists) {
        await this.sdk.createGroup({
          UserPoolId: this.userPoolId,
          GroupName: groupName,
          Description: `Autogenerated group for role ${userRole}`,
        });
      }
    }
  }
}

const toCognitoRoleGroupName = (userRole: string) => `rbac:${userRole}`;
