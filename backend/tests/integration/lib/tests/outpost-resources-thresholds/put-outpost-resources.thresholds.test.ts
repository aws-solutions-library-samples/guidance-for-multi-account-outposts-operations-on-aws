/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { SuperAgentTest } from 'supertest';
import { HttpStatus, malicious } from '../../framework';

const apiURrl = '/api/resources/thresholds';

describe(`PUT ${apiURrl} - Put Outpost Resources Thresholds`, () => {
  let adminRequest: SuperAgentTest;
  let httpEndpointRequest: SuperAgentTest;
  let unauthenticatedRequest: SuperAgentTest;
  let tamperedRequests: SuperAgentTest[];

  const threshold = { soft: 1, hard: 2 };

  const resourceThreshold = {
    resourceCategory: 'EC2',
    resourceType: 'm5.xlarge',
    threshold,
  };

  const accountResourceThreshold = {
    id: 'Outpost',
    resourceThresholds: [resourceThreshold],
  };

  beforeEach(async () => {
    adminRequest = await sessionFactory.admin();
    httpEndpointRequest = await sessionFactory.httpEndpoint();
    tamperedRequests = await sessionFactory.tampered();
    unauthenticatedRequest = await sessionFactory.unauthenticated();
  });

  /**
   * Negative Tests
   */
  test('NEGATIVE - rejects requests with tampered CSRF or invalid / missing CSRF tokens', async () => {
    for (const request of tamperedRequests) {
      await request.put(apiURrl).expect([HttpStatus.UNAUTHORIZED, HttpStatus.FORBIDDEN]);
    }
  });

  test('NEGATIVE - rejects unauthenticated requests', async () => {
    await unauthenticatedRequest.put(apiURrl).expect([HttpStatus.UNAUTHORIZED, HttpStatus.FORBIDDEN]);
  });

  test('NEGATIVE - long path rejected with REQUEST_URI_TOO_LONG', async () => {
    await adminRequest.put(`/api/${malicious.longString}`).expect(HttpStatus.REQUEST_URI_TOO_LONG);
  });

  test('NEGATIVE - HTTP redirects', async () => {
    await expect(httpEndpointRequest.put(apiURrl).send({})).rejects.toMatchObject({
      code: 'ECONNREFUSED',
      errors: expect.arrayContaining([expect.objectContaining({ code: 'ECONNREFUSED' })]),
    });
  });

  /**
   * Positive Tests
   */
  test('POSITIVE - should return resources thresholds as AccountResourceThresholdsUsed', async () => {
    const response = await adminRequest.put(apiURrl).send(accountResourceThreshold).expect(HttpStatus.OK);
    expect(response.body).toEqual(accountResourceThreshold);
  });
});
