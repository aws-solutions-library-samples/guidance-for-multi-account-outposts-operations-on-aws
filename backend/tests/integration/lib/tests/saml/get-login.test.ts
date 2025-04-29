/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SuperAgentTest } from 'supertest';
import { HttpStatus, malicious } from '../../framework';

const apiURrl = '/api/auth/saml/login';

describe(`GET ${apiURrl} - Get SAML Login`, () => {
  let adminRequest: SuperAgentTest;
  let httpEndpointRequest: SuperAgentTest;

  beforeEach(async () => {
    adminRequest = await sessionFactory.admin();
    httpEndpointRequest = await sessionFactory.httpEndpoint();
  });

  /**
   * Negative Tests
   * This endpoint is designed to be used without authentication so no negative tests for
   * unauthenticated, tampered CSRF or invalid / missing CSRF tokens
   */
  test('NEGATIVE - long query rejected with REQUEST_URI_TOO_LONG', async () => {
    await adminRequest.get(apiURrl).query({ foo: malicious.longString }).expect(HttpStatus.REQUEST_URI_TOO_LONG);
  });

  test('NEGATIVE - HTTP redirects', async () => {
    await expect(httpEndpointRequest.get(apiURrl)).rejects.toMatchObject({
      code: 'ECONNREFUSED',
      errors: expect.arrayContaining([expect.objectContaining({ code: 'ECONNREFUSED' })]),
    });
  });

  /**
   * Positive Tests
   */
  test('POSITIVE - should return FOUND', async () => {
    await adminRequest.get(apiURrl).expect(HttpStatus.FOUND);
  });
});
