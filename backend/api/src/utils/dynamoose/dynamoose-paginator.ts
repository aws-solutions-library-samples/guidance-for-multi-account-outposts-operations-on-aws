/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { Item, ItemRetrieverResponse, ObjectType, Query, Scan } from 'nestjs-dynamoose';
import { ListResult } from '../../models/list-result';
import { Pagination, Paginator } from '../../models/paginator';

type ScanOrQuery<T, K> = Scan<Item<T>, K> | Query<Item<T>, K>;

/**
 * Paginator for Dynamoose
 *
 * @param props.query The unpaginated dynamoose query
 * @param props.map Allows a mapping of the returned values
 * @returns A paginator compatible with `PaginationInterceptor`
 *
 * @example <caption>Listing method in a service</caption>
 *          listGizmos() {
 *            return dynamoosePaginator({ query: this.gizmoModel.scan(), defaultMaxItems: 42 });
 *          }
 * @example <caption>Add a mapper for single-table designs</caption>
 *          listGizmos() {
 *            return dynamoosePaginator({
 *              query: this.gizmoModel.scan(),
 *              defaultMaxItems: 42,
 *              map: (dbGizmo) => new Gizmo(dbGizmo)
 *            });
 *          }
 */
export function dynamoosePaginator<TItem, TKey>(props: {
  query: ScanOrQuery<TItem, TKey>;
  defaultMaxItems: number;
}): Paginator<TItem>;
export function dynamoosePaginator<TItem, TKey, TResultType>(props: {
  query: ScanOrQuery<TItem, TKey>;
  defaultMaxItems: number;
  map: (value: Item<TItem>) => TResultType;
}): Paginator<TResultType>;
export function dynamoosePaginator(props: {
  query: ScanOrQuery<unknown, unknown>;
  defaultMaxItems: number;
  map?: (value: unknown) => unknown;
}): Paginator {
  return async (pagination: Pagination<ObjectType>) => {
    let baseRequest = props.query;
    const safeLimit = Math.min(pagination.maxItems ?? props.defaultMaxItems, props.defaultMaxItems);

    if (pagination.nextToken) {
      baseRequest = baseRequest.startAt(pagination.nextToken);
    }

    let response = (await baseRequest.limit(safeLimit).exec()) as ItemRetrieverResponse<unknown>;
    const lastKey = response.lastKey;

    if (props.map) {
      response = response.map(props.map) as ItemRetrieverResponse<unknown>;
    }

    const result: ListResult<unknown, ObjectType> = {
      items: response,
    };
    if (lastKey) {
      result.nextToken = lastKey;
    }

    return result;
  };
}
