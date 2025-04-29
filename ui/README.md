# User Interface (UI)

Project user interface (UI) code built using [ReactJs](https://reactjs.org/),
[React router](https://reactrouter.com/en/main), [TanStack Query](https://tanstack.com/) and
[Cloudscape](https://cloudscape.design/components/).

## 1. Prerequisites

- The solution must have all packages installed and built.
- There has to have been a successful deployment.
- This will only work when the stage has been configured as a `Dev` stage (`envType: EnvType.Dev` in stage config file)

## 2. Running the UI Locally

First, make a copy of the UI config file

```bash
cd $PROJECT_HOME/ui
cp .env.production .env.development.local
```

Edit `.env.development.local` to configure the UI to run locally. It should look as below.

Replace:

- `<stage>` would be the name of your current stage, typically your user name.
- `<region>` your AWS region e.g. `ap-southeast-2`
- See Section 2.1 for API_URL

```
SKIP_PREFLIGHT_CHECK=true
VITE_PUBLIC_URL=/<stage>/
```

Run the UI locally (you will need to run the API first in order to have authentication working).

```bash
cd $PROJECT_HOME/ui
pnpm start
```

The local UI server should now start up and you can access the local UI at `http://localhost:3000`

_Troubleshooting_

When in doubt, refer to the React documentation on
[.env files and their precedence](https://create-react-app.dev/docs/adding-custom-environment-variables/#what-other-env-files-can-be-used).
Files like `.env.local` are included into every stage and may not be overwritten by other values in certain contexts
like local builds. This may cause your UI application to look for the wrong API or UI asset paths depending on how these
values are used from the environment variable configuration.

### 2.2 Useful Files to Reference

Useful components:

- Base routing `ui/src/BaseRoutes.ts`
- Authenticated routing `ui/src/features/authentication/AuthenticatedRoutes.ts`
- Authenticated menu `ui/src/features/authentication/AuthenticatedMenuItems.ts`
- Using context to render component based on current role `ui/src/features/authentication/components/CurrentUserRoleRestrictedComponent.tsx`

## More

Have a look at the [development guide](../docs/DEVELOPMENT.md).

Useful links:

- **React Context** https://react.dev/learn/scaling-up-with-reducer-and-context
- **React Hooks** https://react.dev/reference/react
  - if you ever wondered how invoking `useState` function "remembers" which component it belongs to https://www.netlify.com/blog/2019/03/11/deep-dive-how-do-react-hooks-really-work/
- **Cloudscape** https://cloudscape.design/components/
  - Main UI framework
- **TanStack Query** https://tanstack.com/
  - Used to query data and have a client side caching of the data, the default caching time is 5min (defined in `ui/src/App.tsx`)
  - Invalidating cache will automatically update component with the invalidate key or children of it (e.g. invalidating `['users']` will invalidate `['users', user.uid]` and refresh it as well)
  - If a component queries data with a key, it will update every component sharing the same key
