/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { ResourceCategory, ResourceThresholdUsed } from '@amzn/ee-types';
import {
  Box,
  Button,
  Container,
  Form,
  FormField,
  Header,
  Input,
  Slider,
  SpaceBetween,
} from '@cloudscape-design/components';
import { FC, useEffect, useState } from 'react';

import { displayError, displaySuccess } from '../../helpers/NotificationHelpers';
import { putAccount } from './ResourcesApi';

type ResourcesAvailable = Record<string, number>;

const formatResourceValueCurried = (resourceCategory: ResourceCategory) => (value: number) => {
  const toGigabytes = (bytes: number) => Math.round(bytes / 10 ** 9);
  return resourceCategory === 'S3' ? toGigabytes(value) : value;
};

const categoryUnits = (props: { resourceCategory: ResourceCategory }) => {
  switch (props.resourceCategory) {
    case 'EC2':
      return 'Instances';
    case 'EBS':
    case 'S3':
    default:
      return 'GB';
  }
};

const percent = (numerator: number, denominator: number): number =>
  denominator === 0 ? 0 : Math.round((100 * numerator) / denominator);

const ResourceEditor: FC<{
  accountId: string;
  resourcesAvailable: ResourcesAvailable;
  resources: ResourceThresholdUsed;
}> = (props) => {
  const [hardThresholdValue, setHardThresholdValue] = useState(props.resources.threshold.hard);
  const [softThresholdValue, setSoftThresholdValue] = useState(props.resources.threshold.soft);
  const [isSaveDisabled, setIsSaveDisabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isValid, setIsValid] = useState(true);
  const formatResourceValue = formatResourceValueCurried(props.resources.resourceCategory);
  const formattedResourcesAvailable = formatResourceValue(props.resourcesAvailable[props.resources.resourceType]);
  const formattedHardThresholdValue = formatResourceValue(hardThresholdValue);
  const formattedSoftThresholdValue = formatResourceValue(softThresholdValue);

  useEffect(() => {
    setIsValid(softThresholdValue <= hardThresholdValue);
  }, [softThresholdValue, hardThresholdValue]);

  const getResourceCategoryTypeHeading = (resources: ResourceThresholdUsed): string => {
    const resourceTypeString = resources.resourceCategory !== 'S3' ? ` ${resources.resourceType} ` : ' ';
    return `${resources.resourceCategory}${resourceTypeString}${categoryUnits(props.resources)}`;
  };

  const onSave = () => {
    setIsSaving(true);
    putAccount({
      id: props.accountId,
      resourceThresholds: [
        {
          resourceCategory: props.resources.resourceCategory,
          resourceType: props.resources.resourceType,
          threshold: {
            soft: softThresholdValue,
            hard: hardThresholdValue,
          },
        },
      ],
    })
      .then(() => {
        displaySuccess(
          `Soft (${formattedSoftThresholdValue} ${categoryUnits(
            props.resources,
          )}) and hard (${formattedHardThresholdValue} ${categoryUnits(props.resources)}) ${
            props.resources.resourceType
          } thresholds for ${props.accountId} `,
          'Saved',
        );
        setIsSaveDisabled(true);
      })
      .catch((error: Error) => displayError(`Thresholds not saved.`, error))
      .finally(() => {
        setIsSaving(false);
      });
  };

  return (
    <Container
      footer={
        <div>
          {formattedResourcesAvailable} available on Outpost, alert at {percent(softThresholdValue, hardThresholdValue)}
          % of maximum ({`${formattedHardThresholdValue}`})
        </div>
      }
    >
      <Form
        header={<Header>{`${getResourceCategoryTypeHeading(props.resources)} on ${props.accountId}`}</Header>}
        actions={
          <Button disabled={isSaveDisabled || !isValid} loading={isSaving} onClick={onSave} variant="primary">
            Save
          </Button>
        }
      >
        <div>
          <FormField label="Soft Threshold">
            <div
              className="flex-wrapper"
              style={{ 'display': 'flex', 'gap': '12px', 'align-items': 'flex-start' } as never}
            >
              <div className="slider-wrapper" style={{ 'flex': '1 1', 'max-inline-size': '800px' } as never}>
                <Slider
                  onChange={({ detail }) => {
                    setSoftThresholdValue(+detail.value);
                    setIsSaveDisabled(false);
                  }}
                  value={softThresholdValue as never}
                  invalid={!isValid}
                  max={props.resourcesAvailable[props.resources.resourceType]}
                  min={0}
                />
              </div>
              <SpaceBetween size="m" alignItems="center" direction="horizontal">
                <div className="input-wrapper">
                  <Input
                    type="number"
                    inputMode="numeric"
                    invalid={!isValid}
                    value={softThresholdValue as never}
                    onChange={({ detail }) => {
                      setSoftThresholdValue(+detail.value);
                      setIsSaveDisabled(false);
                    }}
                    controlId="validation-input"
                  />
                </div>
                <Box>{categoryUnits(props.resources)}</Box>
              </SpaceBetween>
            </div>
          </FormField>

          <FormField label="Hard Threshold">
            <div
              className="flex-wrapper"
              style={{ 'display': 'flex', 'gap': '12px', 'align-items': 'flex-start' } as never}
            >
              <div className="slider-wrapper" style={{ 'flex': '1 1', 'max-inline-size': '800px' } as never}>
                <Slider
                  onChange={({ detail }) => {
                    setHardThresholdValue(+detail.value);
                    setIsSaveDisabled(false);
                  }}
                  value={hardThresholdValue as never}
                  invalid={!isValid}
                  max={props.resourcesAvailable[props.resources.resourceType]}
                  min={0}
                />
              </div>
              <SpaceBetween size="m" alignItems="center" direction="horizontal">
                <div className="input-wrapper">
                  <Input
                    type="number"
                    inputMode="numeric"
                    invalid={!isValid}
                    value={hardThresholdValue as never}
                    onChange={({ detail }) => {
                      setHardThresholdValue(+detail.value);
                      setIsSaveDisabled(false);
                    }}
                    controlId="validation-input"
                  />
                </div>
                <Box>{categoryUnits(props.resources)}</Box>
              </SpaceBetween>
            </div>
          </FormField>
        </div>
      </Form>
    </Container>
  );
};

export default ResourceEditor;
