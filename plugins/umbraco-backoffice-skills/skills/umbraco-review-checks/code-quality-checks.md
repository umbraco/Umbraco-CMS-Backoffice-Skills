# Code Quality Checks

## CQ-1: Extension Type Usage

**Severity:** Critical | **Auto-Fix:** Yes

Extensions must use proper Umbraco types, not generic Lit/Web Component patterns.

```typescript
// BAD
@customElement('my-element')
export class MyElement extends LitElement { }

// GOOD
@customElement('my-element')
export class MyElement extends UmbLitElement { }
```

**Detection:** Elements extending `LitElement` instead of `UmbLitElement`

**Auto-Fix:** Replace `LitElement` with `UmbLitElement`, add import from `@umbraco-cms/backoffice/lit-element`

---

## CQ-2: Manifest Registration

**Severity:** High | **Auto-Fix:** No

Extensions must be properly registered in manifests.

```typescript
// BAD - No manifest registration
export class MyDashboard extends UmbLitElement { }

// GOOD - Registered in manifest
export const manifests: Array<ManifestDashboard> = [
  {
    type: 'dashboard',
    alias: 'My.Dashboard',
    name: 'My Dashboard',
    element: () => import('./my-dashboard.element.js'),
  }
];
```

**Detection:** Elements without corresponding manifest entries

**Reference:** `umbraco-dashboard`, `umbraco-workspace` skills

---

## CQ-3: Element Implementation

**Severity:** Medium | **Auto-Fix:** Partial

Elements must follow Umbraco patterns for lifecycle and rendering.

```typescript
// BAD - Direct property manipulation
this.data = newData;

// GOOD - Reactive property
@state()
private _data?: MyData;
```

**Detection:** Missing `@state()` or `@property()` decorators on reactive properties

**Auto-Fix:** Add `@state()` decorator to private reactive properties

---

## CQ-4: Context API Usage

**Severity:** High | **Auto-Fix:** No

Extensions must use Context API for shared state and services.

```typescript
// BAD - Direct service instantiation
const service = new MyService();

// GOOD - Context consumption
this.consumeContext(UMB_NOTIFICATION_CONTEXT, (context) => {
  this._notificationContext = context;
});
```

**Detection:** Direct service instantiation instead of context consumption

Both of these are correct, so don't report either one:
- `consumeContext()` in the constructor, storing the context and calling it with `?.`
- `await this.getContext(...)` at the point of use (e.g. in a click handler)

**Reference:** `umbraco-context-api` skill

---

## CQ-5: State Management

**Severity:** Medium | **Auto-Fix:** No

State must be managed reactively using Umbraco patterns.

```typescript
// BAD - Manual state updates
this.items = await this.fetchItems();
this.requestUpdate();

// GOOD - Observable state
this.observe(
  this._workspaceContext.data,
  (data) => { this._data = data; }
);
```

**Detection:** Manual `requestUpdate()` calls, missing `observe()` usage

**Reference:** `umbraco-state-management` skill

---

## CQ-6: Localization

**Severity:** Medium | **Auto-Fix:** Partial

User-facing text must use localization.

```typescript
// BAD - Hardcoded strings
html`<uui-button>Save</uui-button>`

// GOOD - Localized
html`<uui-button><umb-localize key="general_save"></umb-localize></uui-button>`
```

**Detection:** Hardcoded user-facing strings in templates

**Auto-Fix:** Wrap known strings with `<umb-localize>` for common terms

**Reference:** `umbraco-localization` skill

---

## CQ-7: Naming Conventions

**Severity:** Low | **Auto-Fix:** No

Extensions must follow Umbraco naming conventions.

| Type | File Pattern | Class Pattern | Alias Pattern |
|------|--------------|---------------|---------------|
| Element | `*.element.ts` | `*Element` | - |
| Context | `*.context.ts` | `*Context` | - |
| Controller | `*.controller.ts` | `*Controller` | - |
| Repository | `*.repository.ts` | `*Repository` | - |
| Manifest | `manifests.ts` or `manifest.ts` | - | `Vendor.Name` |

**Detection:** Files/classes not following naming patterns. Core uses `manifests.ts`; the
`dotnet new umbraco-extension` template uses `manifest.ts` — accept either, but be consistent
within one extension.

---

## CQ-8: Conditions

**Severity:** Low | **Auto-Fix:** No

Extensions using conditions must reference valid condition types.

```typescript
// BAD - Invalid condition
conditions: [{ alias: 'Umb.Condition.DoesNotExist' }]

// GOOD - Valid condition (match is required)
conditions: [{ alias: 'Umb.Condition.SectionUserPermission', match: 'Umb.Section.Content' }]
```

**Detection:** Unknown condition aliases in manifests

**Reference:** `umbraco-conditions` skill

---

## CQ-9: Property Editor Schema Alias

**Severity:** Critical | **Auto-Fix:** No

Property editor UIs must reference schema aliases that exist on the server.

```typescript
// BAD - Custom alias without C# implementation
meta: {
  propertyEditorSchemaAlias: 'MyPackage.CustomSchema' // 404 error!
}

// GOOD - Built-in schema
meta: {
  propertyEditorSchemaAlias: 'Umbraco.Plain.String'
}
```

**Detection:** `propertyEditorSchemaAlias` value is not a built-in schema. Common built-ins
include `Umbraco.Plain.String`, `Umbraco.Integer`, `Umbraco.Decimal`, `Umbraco.Plain.Json`,
`Umbraco.DateTime`, `Umbraco.TrueFalse`, `Umbraco.TextBox` and `Umbraco.TextArea` — this list
is **not exhaustive**. Before flagging an `Umbraco.*` alias, check the installed client:

```bash
grep -rhoE "propertyEditorSchemaAlias: ?['\"]Umbraco\.[A-Za-z.]+" \
  Client/node_modules/@umbraco-cms/backoffice/dist-cms/packages | sort -u
```

If custom alias used, verify corresponding C# `DataEditor` exists in project.

**Reference:** `umbraco-property-editor-ui`, `umbraco-property-editor-schema` skills

---

## CQ-10: Outdated API Usage (pre-v18 patterns)

**Severity:** High | **Auto-Fix:** No

Code copied from older majors compiles poorly or fails silently on current Umbraco.

| Outdated pattern | Use instead |
|------------------|-------------|
| `new CustomEvent('property-value-change')` in a property editor | `this.dispatchEvent(new UmbChangeEvent())` from `@umbraco-cms/backoffice/event` |
| Reading a token (`getLatestToken`, `OpenAPI.TOKEN`, `localStorage`) for a custom API client | `authContext.configureClient(client)` in a `backofficeEntryPoint` (auth is httpOnly-cookie based) |
| `backofficeEntryPoint` that configures the API client but is not in the bundle `umbraco-package.json` loads | Register the entry point in `bundle.manifests.ts` |
| Tree data source reading `args.skip` / `args.take`, or results without `totalBefore` / `totalAfter` | `args.paging`; return `UmbTargetPagedModel` (pad `totalBefore`/`totalAfter` to `0` for flat trees) |
| `type: 'treeStore'` manifest | Removed — drop it |
| C# `SwaggerGenOptions` / Swashbuckle registration | `builder.AddBackOfficeOpenApiDocument(name, doc => doc.WithTitle(...).WithBackOfficeAuthentication())` |

**Detection:** Search the extension for the patterns in the left column.

**Reference:** `umbraco-property-editor-ui`, `umbraco-openapi-client`, `umbraco-entry-point`, `umbraco-tree` skills
