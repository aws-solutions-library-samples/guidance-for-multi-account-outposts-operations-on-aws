/*
 *  Copyright 2024 Amazon.com, Inc. or its affiliates. All Rights Reserved.
 *  SPDX-License-Identifier: LicenseRef-.amazon.com.-AmznSL-1.0
 *  Licensed under the Amazon Software License  http://aws.amazon.com/asl/
 */
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from '@cloudscape-design/components/top-navigation';
import AppLayout from '@cloudscape-design/components/app-layout';
import SideNavigation, { SideNavigationProps } from '@cloudscape-design/components/side-navigation';
import type { TopNavigationProps } from '@cloudscape-design/components/top-navigation';
import Flashbar, { FlashbarProps } from '@cloudscape-design/components/flashbar';
import { applyMode, Mode } from '@cloudscape-design/global-styles';
import { addPrefixToInternalLink } from '../../helpers/LinkHelpers';
import { useApplicationContext } from '../../context/ApplicationContext';

export interface MainLayoutProps {
  basePath: string;
  children?: JSX.Element;
  sideNavigation?: SideNavigationProps.Item[];
  topMenu?: TopNavigationProps.Utility[];
}

export const MainLayout = ({ basePath, children, sideNavigation, topMenu }: MainLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { assets, branding, settings, websiteBasePath } = useApplicationContext();
  const [notifications, setNotifications] = useState<FlashbarProps.MessageDefinition[]>([]);
  const [mode, setMode] = useState<Mode>(Mode.Light);

  const onDismissNotification = (dismissId: string) => {
    setNotifications((notifications) => notifications.filter(({ id }) => id !== dismissId));
  };

  useEffect(() => {
    if (settings.versionDisclaimerHeader && settings.versionDisclaimerContent) {
      setNotifications([
        {
          type: 'info',
          dismissible: true,
          dismissLabel: 'Dismiss disclaimer',
          onDismiss: () => onDismissNotification('disclaimer-notification'),
          statusIconAriaLabel: 'info',
          header: <>{settings.versionDisclaimerHeader}</>,
          content: (
            <>
              {settings.version ? `${settings.version}: ` : ''}
              {settings.versionDisclaimerContent}
            </>
          ),
          id: 'disclaimer-notification',
        },
      ]);
    }
  }, []);

  useEffect(() => {
    applyMode(mode);
  }, [mode]);

  const pathname = location?.pathname ?? '';

  return (
    <>
      <div id="h" style={{ position: 'sticky', top: 0, zIndex: 1002 }}>
        <TopNavigation
          i18nStrings={{
            overflowMenuTriggerText: 'More',
            overflowMenuTitleText: 'All',
            overflowMenuBackIconAriaLabel: 'Back',
            overflowMenuDismissIconAriaLabel: 'Close menu',
          }}
          identity={{
            href: addPrefixToInternalLink(websiteBasePath, basePath),
            title: branding.main.title,
            logo: { src: assets.images.logoImage, alt: `${branding.main.title} logo` },
            onFollow: (event) => {
              event.preventDefault();
              if (location.pathname !== basePath) {
                navigate(basePath);
              }
            },
          }}
          utilities={[
            {
              type: 'button',
              text: mode === Mode.Light ? 'Dark' : 'Light',
              onClick: () => setMode(mode === Mode.Light ? Mode.Dark : Mode.Light),
            },
            ...(topMenu || []),
          ]}
        />
      </div>
      <AppLayout
        headerSelector="#h"
        toolsHide
        ariaLabels={{ navigationClose: 'close' }}
        maxContentWidth={10000} // TODO could be per page, but is set as default for map page
        navigation={
          <SideNavigation
            activeHref={addPrefixToInternalLink(websiteBasePath, pathname)}
            items={sideNavigation || []}
            onFollow={(event) => {
              if (!event.detail.external) {
                event.preventDefault();
                navigate(event.detail.href.replace(websiteBasePath, ''));
              }
            }}
          />
        }
        content={children}
        notifications={<Flashbar items={notifications} />}
      />
    </>
  );
};
