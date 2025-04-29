/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * Updates a JSON Web Token's (JWT's) claims/properties, returning a new JWT with the applied updates. The new JWT is
 * not valid since it is not resigned, however. This allows tests to simulate JWT tampering attacks against APIs by
 * spoofing various claims within the JWT.
 * @param token The JWT to be updated
 * @param param1
 * @param param1.headerUpdates The JOSE header parameters to be modified
 * @param param1.bodyUpdates The JWT claims to be modified
 * @return The updated, invalid JWT
 */
export function jwtTamper(
  token: string,
  {
    headerUpdates = {},
    bodyUpdates = {},
  }: { headerUpdates?: Record<string, unknown>; bodyUpdates?: Record<string, unknown> },
): string {
  // Extract/decode original header, body, and signature
  const [b64header, b64body, signature] = token.split('.');

  const decodeObj = (str: string) => JSON.parse(Buffer.from(str, 'base64').toString('utf8'));
  const header = decodeObj(b64header);
  const body = decodeObj(b64body);

  // Update values
  const updateAttrs = (obj: { [x: string]: unknown }, updates: Record<string, unknown>) =>
    Object.entries(updates).forEach(([key, val]) => {
      obj[key] = val;
    });
  updateAttrs(header, headerUpdates);
  updateAttrs(body, bodyUpdates);

  // Re-encode/rejoin updated header and body with signature
  const encodeObj = (obj: unknown) => trimEnd(Buffer.from(JSON.stringify(obj)).toString('base64'), '=');
  return [encodeObj(header), encodeObj(body), signature].join('.');
}

const trimEnd = (str: string, c = '\\s') => str.replace(new RegExp(`^(.*?)([${c}]*)$`), '$1');
