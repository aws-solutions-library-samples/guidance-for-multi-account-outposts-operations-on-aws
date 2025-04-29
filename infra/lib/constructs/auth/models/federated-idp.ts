/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
export interface FederatedIdentityProvider {
  /**
   * Identity provider id.
   * The usual practice is to keep this same as the domain name of the IdP.
   * For example, when connecting with an IdP that has users "user1@domain1.com", "user2@domain1.com" etc then
   * the id should be set to "domain1.com"
   */
  id: string;

  /**
   * Some name for the IdP. (such as 'com.ee', 'EEAD' etc)
   */
  name: string;

  /**
   * Display name (such as 'Employee Login', 'AD Login' etc). This can be used in UI to login options.
   */
  displayName: string;

  /**
   * Identity provider SAML metadata.
   *
   * Provide the full path and file name of the metadata XML file relative to the config file.
   *
   * For example:
   * `path.join(__dirname, '../saml-metadata/testidp1.xml')`
   */
  metadataFileName: string;

  /**
   * The role that the user will be given on sign up
   */
  userRole: string;

  /**
   * `AWS::Cognito::UserPoolIdentityProvider.AttributeMapping`.
   *
   * @see http://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-resource-cognito-userpoolidentityprovider.html#cfn-cognito-userpoolidentityprovider-attributemapping
   */
  attributeMapping?: Record<string, string>;
}
