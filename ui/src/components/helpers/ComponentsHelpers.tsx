/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
/**
 * Used to transform a component type to a function component
 */
export const withWrapper = <E extends object>(Comp: React.ComponentType) =>
  function component(props?: E): JSX.Element {
    return <Comp {...props} />;
  };

export const getComponent = <E extends object>(component: React.FunctionComponent<E>, props: E) => component(props);

export const componentTypeToComponent = <E extends object>(Comp: React.ComponentType, props: E) =>
  getComponent(withWrapper(Comp), props);
