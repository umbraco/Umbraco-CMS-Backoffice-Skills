---
name: umbraco-dashboard
description: Implement dashboards in Umbraco backoffice using official docs
version: 1.0.0
location: managed
allowed-tools: Read, Write, Edit, WebFetch
---

# Umbraco Dashboard

## What is it?
Dashboards are customizable components that appear in Umbraco's backoffice sections to display information and functionality. They show an 'editor' for the selected item in the tree or default section information when no item is selected. Dashboards use conditions to control where and when they appear in the backoffice.

## Documentation
Always fetch the latest docs before implementing:

- **Main docs**: https://docs.umbraco.com/umbraco-cms/19.latest/extend-your-project/backoffice-extensions/extending-overview/extension-types/dashboard
- **Foundation**: https://docs.umbraco.com/umbraco-cms/19.latest/extend-your-project/backoffice-extensions/foundation
- **Extension Registry**: https://docs.umbraco.com/umbraco-cms/19.latest/extend-your-project/backoffice-extensions/extending-overview/extension-registry
- **Tutorial**: https://docs.umbraco.com/umbraco-cms/19.latest/extend-your-project/tutorials/creating-a-custom-dashboard

## Reference Example

The Umbraco source includes a working example:

**Location**: `/Umbraco-CMS/src/Umbraco.Web.UI.Client/examples/dashboard-with-property-dataset/`

This example demonstrates a dashboard that uses property datasets for data binding. Study this for production patterns.

## Related Foundation Skills

If you need to explain these foundational concepts when implementing dashboards, reference these skills:

- **Umbraco Element / UmbElementMixin**: When implementing dashboard elements, explaining UmbElementMixin, UmbLitElement, or base class patterns
  - Reference skill: `umbraco-umbraco-element`

- **Context API**: When implementing context consumption (consumeContext), providing contexts, or accessing services like UMB_NOTIFICATION_CONTEXT
  - Reference skill: `umbraco-context-api`

- **Localization**: When implementing translations, using localize.term(), or adding multi-language support
  - Reference skill: `umbraco-localization`

- **State Management**: When implementing reactive state, using observables, UmbState, or @state() decorator
  - Reference skill: `umbraco-state-management`

- **Conditions**: When implementing visibility controls, section restrictions, or conditional rendering
  - Reference skill: `umbraco-conditions`

## Workflow

1. **Fetch docs** - Use WebFetch on the URLs above
2. **Ask questions** - What section? What functionality? Who can access?
3. **Generate files** - Create manifest + implementation based on latest docs
4. **Explain** - Show what was created and how to test

## Minimal Examples

These match the TypeScript/Vite project that `umbraco-extension-template` creates: the
manifest lives in `Client/src/`, the element is lazy-loaded, and the manifest array is
added to `Client/src/bundle.manifests.ts`.

### Manifest (`Client/src/dashboards/manifest.ts`)
```typescript
export const manifests: Array<UmbExtensionManifest> = [
  {
    type: 'dashboard',
    alias: 'My.Dashboard',
    name: 'My Dashboard',
    element: () => import('./my-dashboard.element.js'),
    weight: 100,
    meta: {
      label: 'My Dashboard',
      pathname: 'my-dashboard',
    },
    conditions: [
      {
        alias: 'Umb.Condition.SectionAlias',
        match: 'Umb.Section.Content',
      },
    ],
  },
];
```

### Element (`Client/src/dashboards/my-dashboard.element.ts`)
```typescript
import { css, customElement, html } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';

@customElement('my-dashboard')
export class MyDashboardElement extends UmbLitElement {
  override render() {
    return html`
      <uui-box headline="My Dashboard">
        <p>Dashboard content goes here</p>
      </uui-box>
    `;
  }

  static override styles = css`
    :host {
      display: block;
      padding: var(--uui-size-layout-1);
    }
  `;
}

export default MyDashboardElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-dashboard': MyDashboardElement;
  }
}
```

### Register it (`Client/src/bundle.manifests.ts`)
```typescript
import { manifests as dashboards } from './dashboards/manifest.js';

export const manifests: Array<UmbExtensionManifest> = [
  // ...the manifests already listed here
  ...dashboards,
];
```

That's it! Always fetch fresh docs, keep examples minimal, generate complete working code.
