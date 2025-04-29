# Backend API

- [1. Getting started](#1-getting-started)
  - [1.1. Selecting optional features](#11-selecting-optional-features)
  - [1.2. Modifying main features](#12-modifying-main-features)
- [2. Local debugging](#2-local-debugging)
  - [2.1. Prerequisites](#21-prerequisites)
  - [2.2. Running the API Locally](#22-running-the-api-locally)
- [3. More](#3-more)

## 1. Getting started

The following table shows all the main features

| Feature         | Location                       | Functionality                                                   |
| --------------- | ------------------------------ | --------------------------------------------------------------- |
| Audit           | `src/features/audit`           | Capture certain events and log them separately                  |
| Auth            | `src/features/auth`            | Authentication and Authorization                                |
| Context         | `src/features/context`         | Store the current execution context, including the current user |
| Csrf            | `src/features/csrf`            | Protection against Cross Site Request Forgery                   |
| User Management | `src/features/user-management` | User Management                                                 |

While any one of these features may be removed, other features may depend on a feature that you wish to remove so code
breakages will have to be dealt with. For example, the Context feature is used by the Audit and Auth features.

## 2. Local debugging

This section will demonstrate how to locally develop the API.

### 2.1. Prerequisites

- The solution must have all packages installed and built.
- There has to have been a successful deployment.
- This will only work when the stage has been configured as a `Dev` stage (`envType: EnvType.Dev` in stage config file)

### 2.2. Running the API Locally

To run the API locally you must first create a local run configuration. To do this, create a new file under
`backend/api/.env.local` and fill it with the following settings:

```bash
AWS_REGION=<aws region>
AWS_PROFILE=<aws profile>
AWS_LAMBDA_NAME=<name of the deployed lambda>
```

For example:

```bash
AWS_REGION=eu-west-2
AWS_PROFILE=myprofile
AWS_LAMBDA_NAME=username-ldn-solution-apiHandler
```

For the `AWS_LAMBDA_NAME` have a look at the deployed lambda on your AWS account, it would have `apiHandler` in the
name.

Now you can start the API like this:

```bash
cd backend/api
pnpm start # for non-watch mode, OR
pnpm start:watch # for watch mode
pnpm start:debug # if you wish to attach a debugger
pnpm start:repl # open the NestJS REPL console (EXPERIMENTAL)
```

**Note:** The local lambda emulator needs to adjust the execution role of the deployed lambda. This may take several
seconds to come into effect so if the emulator crashes on the first run, wait 10s and try again.

The local API server should now start up on `http://localhost:4000/<stage>`

`<stage>` will be your stage.

## 3. More

Have a look at the [development guide](../docs/Development.md).
