/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Construct } from 'constructs';
import { Resource } from 'aws-cdk-lib';
import { IUserPoolIdentityProvider, CfnUserPoolIdentityProvider, UserPool } from 'aws-cdk-lib/aws-cognito';

export interface UserPoolIdentityProviderSamlProps {
  /**
   * The identifier of the federated IDP. Used by Cognito to identify and reference the IDP
   */
  id: string;

  /**
   * Metadata XML
   *
   * @see https://aws.amazon.com/blogs/mobile/building-adfs-federation-for-your-web-app-using-amazon-cognito-user-pools/
   */
  metadata: string;

  /**
   * Friendly name of the Identity Provider
   */
  name: string;

  /**
   * The Cognito UserPool that federates with the external IDP
   */
  userPool: UserPool;

  /**
   * Mapping of claims from the external IDP to Cognito
   *
   * @default Mapping for MS Active Directory
   */
  attributeMapping?: Record<string, string>;
}

/**
 * A SAML based identity provider for Cognito.
 *
 * Allows federating with external IDPs like Active Directory.
 */
export class UserPoolIdentityProviderSaml extends Resource implements IUserPoolIdentityProvider {
  readonly providerName: string;

  constructor(scope: Construct, id: string, props: UserPoolIdentityProviderSamlProps) {
    super(scope, id);
    props.userPool.registerIdentityProvider(this);

    const resource = new CfnUserPoolIdentityProvider(this, 'Resource', {
      providerDetails: {
        MetadataFile: props.metadata,
      },
      providerName: props.name,
      providerType: 'SAML',
      userPoolId: props.userPool.userPoolId,
      attributeMapping: props.attributeMapping ?? {
        name: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
        given_name: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname',
        family_name: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname',
        email: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
      },
      idpIdentifiers: [props.id],
    });

    this.providerName = super.getResourceNameAttribute(resource.ref);
  }
}
