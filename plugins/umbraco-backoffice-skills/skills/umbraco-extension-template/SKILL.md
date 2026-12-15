---
name: umbraco-extension-template
description: Create new Umbraco backoffice extensions using the official dotnet template
version: 1.0.0
location: managed
allowed-tools: Read, Write, Edit, WebFetch, Bash
---

# Umbraco Extension Template

## What is it?
The Umbraco Extension Template is the official .NET template for creating backoffice extensions. It provides a pre-configured project structure with TypeScript/Vite tooling, proper folder structure, and all essential files needed for extension development. Every Umbraco backoffice extension should start with this template.

## Documentation
Always fetch the latest docs before implementing:

- **Main docs**: https://docs.umbraco.com/umbraco-cms/18.latest/extend-your-project/backoffice-extensions/development-flow/umbraco-extension-template
- **Development Flow**: https://docs.umbraco.com/umbraco-cms/18.latest/extend-your-project/backoffice-extensions/development-flow
- **Foundation**: https://docs.umbraco.com/umbraco-cms/18.latest/extend-your-project/backoffice-extensions/foundation

## Prerequisites

- .NET SDK 10.0 or later
- Node.js 24 or later

## Workflow

0. **Version guard**: Invoke `umbraco-version-guard` first to confirm the target site's
   Umbraco major matches the major these skills target. Stop on a mismatch.
1. **Install template** (one-time): `dotnet new install Umbraco.Templates@<newest 18.x>`; see below
2. **Create extension**: `dotnet new umbraco-extension -n MyExtension`
3. **Install dependencies**: `cd MyExtension/Client && npm install`
4. **Start development**: `npm run watch`
5. **Build for production**: `npm run build`

## Commands

### Install the Template
```bash
# Newest stable Umbraco 18.x template
TPL=$(curl -s https://api.nuget.org/v3-flatcontainer/umbraco.templates/index.json | grep -oE '"18\.[0-9]+\.[0-9]+"' | tr -d '"' | tail -1)
dotnet new install Umbraco.Templates@$TPL
```

Pin the version: an unpinned install gets the newest major's template, and the extension
would then target that major's `@umbraco-cms/backoffice`. If `package-script-writer` has just
installed the 18.x templates for the site, skip this step.

### Create New Extension (Basic)
```bash
dotnet new umbraco-extension -n MyExtension
```

### Create New Extension (With Examples)
```bash
dotnet new umbraco-extension -n MyExtension -ex
```
The `-ex` flag adds an example dashboard (`Client/src/dashboards/`) that calls the example API,
plus a sample response model (`ViewModels/`).

## Project Structure

### Basic Template
The basic template already includes a backoffice API controller, its OpenAPI registration and
a generated TypeScript client wired up in the entry point:
```
MyExtension/
├── MyExtension.csproj
├── Constants.cs
├── README.txt
├── Composers/
│   └── MyExtensionApiComposer.cs      # Registers the backoffice OpenAPI document
├── Controllers/
│   ├── MyExtensionApiController.cs
│   └── MyExtensionApiControllerBase.cs
└── Client/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── public/umbraco-package.json     # Loads the bundle
    └── src/
        ├── api/                        # Generated API client
        ├── bundle.manifests.ts         # Collates all manifests
        └── entrypoints/                # Entry point (configures the API client)
```

### With Examples (-ex flag)
Same as above, plus `Client/src/dashboards/` (example dashboard calling the API) and
`ViewModels/` (sample response model).

## Development Commands

```bash
# Navigate to Client folder
cd MyExtension/Client

# Install dependencies
npm install

# Development with hot reload
npm run watch

# Production build
npm run build

# Type checking
npm run check
```

## Troubleshooting

**`npm install` fails with `ETARGET` / "No matching version found for @umbraco-cms/backoffice"**
The template can reference a client version that isn't published to npm yet. Check what is
published and pin the newest version of the same major in `Client/package.json`:
```bash
npm view @umbraco-cms/backoffice versions --json
```

**`npm install` warns that install scripts are "not yet covered by allowScripts"**
Newer npm versions warn when a dependency (e.g. `esbuild`) has an install script that the
project hasn't explicitly allowed. It's a warning, not an error: if `npm run build` succeeds,
no action is needed.

## Build and Deploy

### Publish the Extension
```bash
dotnet publish --configuration Release
```

### Create NuGet Package
```bash
dotnet pack --configuration Release
```

## Minimal Example

After running the template, add your first manifest in `Client/src/`:

### manifest.ts
```typescript
export const manifests: Array<UmbExtensionManifest> = [
  {
    name: "My Extension Entrypoint",
    alias: "MyExtension.Entrypoint",
    type: "backofficeEntryPoint",
    js: () => import("./entrypoint.js"),
  },
];
```

### entrypoint.ts
```typescript
import type { UmbEntryPointOnInit } from "@umbraco-cms/backoffice/extension-api";

export const onInit: UmbEntryPointOnInit = (_host, _extensionRegistry) => {
  console.log("Extension loaded!");
};
```

## IMPORTANT: Add Extension to Umbraco Instance

After creating a new extension, you **MUST** add it as a project reference to the main Umbraco instance. Without this step, the extension will not load.

**Reference skill: `umbraco-add-extension-reference`**

This skill explains how to add the new extension's `.csproj` file as a `<ProjectReference>` in the main Umbraco project (e.g., `Umbraco-CMS.Skills.csproj`).

## Related Skills

After creating your extension, use these skills to add functionality:

- **Sections**: Reference skill: `umbraco-sections`
- **Dashboards**: Reference skill: `umbraco-dashboard`
- **Menus**: Reference skill: `umbraco-menu`
- **Workspaces**: Reference skill: `umbraco-workspace`
- **Trees**: Reference skill: `umbraco-tree`

For complete extension blueprints with working examples:
- Reference skill: `umbraco-backoffice`

That's it! Always fetch fresh docs, use the template to scaffold, add the project reference, then add extension types as needed.
