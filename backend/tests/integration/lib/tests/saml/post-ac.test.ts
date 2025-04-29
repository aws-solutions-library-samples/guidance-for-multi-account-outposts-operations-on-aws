/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SuperAgentTest } from 'supertest';
import { HttpStatus, malicious } from '../../framework';

const apiURrl = '/api/auth/saml/ac';

describe(`POST ${apiURrl} - Post AC`, () => {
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
  test('NEGATIVE - large data rejected with REQUEST_ENTITY_TOO_LARGE', async () => {
    await adminRequest.post(apiURrl).send({ foo: malicious.longString }).expect(HttpStatus.REQUEST_ENTITY_TOO_LARGE);
  });

  test('NEGATIVE - HTTP redirects', async () => {
    await expect(httpEndpointRequest.post(apiURrl).send({ user: 'foo' })).rejects.toMatchObject({
      code: 'ECONNREFUSED',
      errors: expect.arrayContaining([expect.objectContaining({ code: 'ECONNREFUSED' })]),
    });
  });

  /**
   * Positive Tests
   */
  test('POSITIVE - should return OK', async () => {
    await adminRequest.post(apiURrl).send({ user: 'foo' }).expect(HttpStatus.FOUND);
  });
});
