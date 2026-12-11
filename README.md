# Umbraco Backoffice Skills Marketplace

> **Experimental Beta:** This project is an exploration of what's possible with Skills for Umbraco. It's evolving as we learn what works best.

A Claude Code plugin marketplace with 67 skills for Umbraco backoffice customization and testing.

## Quick Start

> **This is the Umbraco 18 line.** These skills target Umbraco 18 and install from the `v18/main` branch.
> For the latest Umbraco major, use the README on [`main`](https://github.com/umbraco/Umbraco-CMS-Backoffice-Skills).

Add the marketplace (pinned to the `v18/main` branch):
```bash
/plugin marketplace add https://github.com/umbraco/Umbraco-CMS-Backoffice-Skills.git#v18/main
```

Install the plugins:
```bash
# Backoffice extension skills (59 skills)
/plugin install umbraco-cms-backoffice-skills@umbraco-backoffice-marketplace

# Testing skills (8 skills) - optional but recommended
/plugin install umbraco-cms-backoffice-testing-skills@umbraco-backoffice-marketplace
```

---

## ⚠️ Match the skills to your Umbraco major

**These skills are versioned to a single Umbraco major** (tree data sources, auth, OpenAPI
registration and more differ between majors, so loading the wrong line produces
confidently-incorrect code). Each major gets its own line, following one rule:

- **The default `main` branch always targets the latest supported major.**
- **Older majors live on a `vN/main` branch** (e.g. `v17/main`).

So pick your install by your site's major:

| Your site is… | Install command |
|---|---|
| **The latest major** (whatever `main` currently targets) | `/plugin marketplace add umbraco/Umbraco-CMS-Backoffice-Skills` |
| **An older major `N`** | `/plugin marketplace add https://github.com/umbraco/Umbraco-CMS-Backoffice-Skills.git#vN/main` |

> _Currently `main` targets Umbraco 19, `v18/main` (this branch) targets Umbraco 18, and `v17/main`
> targets Umbraco 17. When a new major ships, `main` moves to it and the previous major moves to its
> own `vN/main`._

For the **Vercel Skills CLI** (Cursor/Copilot/Windsurf), point the repo URL at the matching
branch with a `#vN/main` suffix (e.g. `umbraco/Umbraco-CMS-Backoffice-Skills#v18/main`). Don't use a `.../tree/vN/main/...`
URL: the CLI reads the branch only up to the first `/`, so it would look for a `vN` branch.

**Not sure which major your site is?** Check the `Umbraco.Cms` version in your project's
`.csproj`, or the `@umbraco-cms/backoffice` version in your `Client/package.json`.

**Automatic safety net:** the `umbraco-version-guard` skill runs as a preflight inside the
entry skills (`umbraco-quickstart`, `umbraco-backoffice`, `umbraco-extension-template`). It
derives the major these skills target from the plugin itself, detects your site's major,
and **stops with a warning if they don't match** — so a mismatch can't silently produce
wrong code, and the check stays correct as new majors ship. Run it directly any time with
`/umbraco-version-guard`.

---

## Install for Other Editors (Cursor, GitHub Copilot, Windsurf, and more)

These skills use the open [SKILL.md](https://agentskills.io/home) format, which is now supported natively by multiple AI coding tools. You can install them into any supported editor using the [Vercel Skills CLI](https://github.com/vercel-labs/skills).

> **Important:** Always use the `-a` flag to target your editor, otherwise skills will be symlinked into every supported agent directory.

Install all skills for your editor:
```bash
# For Cursor
npx skills add umbraco/Umbraco-CMS-Backoffice-Skills#v18/main --skill '*' -a cursor

# For GitHub Copilot
npx skills add umbraco/Umbraco-CMS-Backoffice-Skills#v18/main --skill '*' -a github-copilot

# For Windsurf
npx skills add umbraco/Umbraco-CMS-Backoffice-Skills#v18/main --skill '*' -a windsurf
```

Or install each skill set separately:
```bash
# Backoffice extension skills (59 skills)
npx skills add umbraco/Umbraco-CMS-Backoffice-Skills/plugins/umbraco-backoffice-skills/skills#v18/main -a cursor

# Testing skills (8 skills) - optional but recommended
npx skills add umbraco/Umbraco-CMS-Backoffice-Skills/plugins/umbraco-testing-skills/skills#v18/main -a cursor
```

```bash
# Install specific skills
npx skills add umbraco/Umbraco-CMS-Backoffice-Skills#v18/main --skill umbraco-dashboard --skill umbraco-tree -a cursor
```

### Editor Requirements

| Editor | Minimum Version | Skills Path |
|--------|----------------|-------------|
| **Cursor** | 2.4+ (January 2026) | `.cursor/skills/` |
| **GitHub Copilot** (VS Code) | VS Code 1.109+ (January 2026) | `.github/skills/` |
| **GitHub Copilot** (Coding Agent) | Supported | `.github/skills/` |
| **Windsurf** | Current | `.windsurf/skills/` |
| **Claude Code** | Current (use Quick Start above) | `.claude/skills/` |

All of these editors load skills **on-demand** — only the skill relevant to your current task is loaded into context, so installing all 67 skills won't affect performance.

---

## Getting Started Skills

These skills are your entry points for Umbraco backoffice extension development. Start here.

### `umbraco-quickstart` - Quick Setup

**Start here if you're new.** Sets up everything in one command and guides you through planning, building, and validating your extension.

```bash
# Full setup with custom credentials
/umbraco-quickstart MyUmbracoSite MyExtension --email a@a.co.uk --password Admin123456

# With default credentials (admin@test.com / SecurePass1234)
/umbraco-quickstart MyUmbracoSite MyExtension

# Just instance name - will prompt for extension name
/umbraco-quickstart MyUmbracoSite

# No arguments - detects existing or prompts for names
/umbraco-quickstart
```

This skill follows a **PLAN → BUILD → VALIDATE** workflow:

1. **Setup** - Create Umbraco instance and extension (if needed), register extension
2. **Plan** - Enter plan mode with ASCII wireframes, identify extension types, map data flow
3. **Build** - Generate code using identified sub-skills
4. **Review** - Auto-run `umbraco-extension-reviewer` to catch and fix issues
5. **Validate** - Auto-validate in browser (if Playwright MCP or browser automation available) or provide manual test steps

---

### Manual Setup

If you prefer to set things up step by step:

#### 1. Create an Umbraco Instance

Use the `package-script-writer` skill to create an Umbraco instance using the [PSW CLI](https://github.com/prjseal/Package-Script-Writer-CLI).

```bash
/package-script-writer MyProject
```

Thanks to Paul Seal ([@prjseal](https://github.com/prjseal)) for his hard work on the PSW CLI.

#### 2. Create an Extension

Use `umbraco-extension-template` to create a new extension project:

```bash
/umbraco-extension-template MyFeature
```

Or manually:
```bash
dotnet new install Umbraco.Templates
dotnet new umbraco-extension -n MyExtension -ex
cd MyExtension/Client && npm install && npm run watch
```

#### 3. Register the Extension

Use `umbraco-add-extension-reference` to register your extension with the Umbraco project:

```bash
/umbraco-add-extension-reference MyExtension
```

This adds a `<ProjectReference>` to your Umbraco `.csproj` file so the extension loads.

---

### `umbraco-backoffice` - The Backbone Skill

**This is the most important skill.** It provides:

- **Complete Extension Map** - Visual diagram showing where ALL 57 extension types appear in the backoffice UI
- **Working Blueprints** - Copy-and-adapt examples for common patterns
- **Sub-Skill Reference** - Links to all other skills organised by category

**Use this skill when:**
- Starting a new backoffice customisation project
- Understanding how extension types connect together
- Finding the right skill for a specific UI location

**Blueprints included:**
| Blueprint | Description | Skills Used |
|-----------|-------------|-------------|
| Blueprint 1 | Section + Menu + Dashboard + Workspace | 6 skills |
| TimeDashboard | 13 extension types working together | 13 skills |
| tree-example | Settings tree with workspace | 7 skills |
| notes-wiki | Full-stack with C# backend | 27 skills |

```bash
/umbraco-backoffice
```

---

## Best Practice: Add Source Code References

These skills work best when Claude has access to the Umbraco source code. This allows Claude to:
- Reference actual Umbraco implementations and patterns
- Understand types, interfaces, and base classes
- Follow existing code conventions accurately

**Recommended setup:**

1. Clone the repositories alongside your project:
   ```bash
   git clone https://github.com/umbraco/Umbraco-CMS.git
   git clone https://github.com/umbraco/Umbraco.UI.git
   ```

2. Add them as working directories in Claude Code:
   ```bash
   /add-dir /path/to/Umbraco-CMS/src/Umbraco.Web.UI.Client
   /add-dir /path/to/Umbraco.UI/packages/uui
   ```

This gives Claude direct access to:
- **Umbraco.Web.UI.Client** - Backoffice TypeScript source code
- **UUI** - Umbraco UI component library

---

## All Skills Reference

### Foundation (10 skills)
Core architectural concepts used across all extensions:

| Skill | Description |
|-------|-------------|
| `umbraco-context-api` | Provider-consumer pattern for data sharing |
| `umbraco-repository-pattern` | Data access layer abstraction |
| `umbraco-extension-registry` | Dynamic extension registration |
| `umbraco-conditions` | Control where extensions appear |
| `umbraco-state-management` | Reactive UI with @state |
| `umbraco-localization` | Multi-language support |
| `umbraco-routing` | URL structure and navigation |
| `umbraco-notifications` | Toast messages and events |
| `umbraco-umbraco-element` | Base class for components |
| `umbraco-controllers` | C# API endpoints |

### Extension Types (30 skills)
UI extensions for the backoffice:

**Navigation & Sections**
- `umbraco-sections` - Top-level navigation
- `umbraco-menu` / `umbraco-menu-items` - Sidebar menus
- `umbraco-header-apps` - Header bar apps

**Content Areas**
- `umbraco-dashboard` - Welcome panels
- `umbraco-workspace` - Entity editing views
- `umbraco-tree` / `umbraco-tree-item` - Hierarchical navigation
- `umbraco-collection` / `umbraco-collection-view` / `umbraco-collection-action` - List/grid views

**Actions**
- `umbraco-entity-actions` - Context menu actions
- `umbraco-entity-bulk-actions` - Multi-select operations
- `umbraco-entity-create-option-action` - Create menu options
- `umbraco-current-user-action` - User profile actions

**UI Components**
- `umbraco-modals` - Dialogs and sidebars
- `umbraco-icons` - Custom icon sets
- `umbraco-theme` - Backoffice themes
- `umbraco-ufm-component` - Umbraco Flavored Markdown

**Search & Preview**
- `umbraco-search-provider` - Global search
- `umbraco-search-result-item` - Custom result rendering
- `umbraco-preview-app-provider` - Content preview apps

**Advanced**
- `umbraco-global-context` - App-wide shared state
- `umbraco-kinds` - Reusable manifest templates
- `umbraco-dynamic-root` - Content picker configuration
- `umbraco-user-profile-app` - User profile tabs
- `umbraco-health-check` - System health checks
- `umbraco-package-view` - Package configuration UI
- `umbraco-entry-point` / `umbraco-bundle` - Extension lifecycle

### Property Editors (6 skills)
Custom data type editors:

| Skill | Description |
|-------|-------------|
| `umbraco-property-editor-ui` | Visual editor component |
| `umbraco-property-editor-schema` | Data validation |
| `umbraco-property-action` | Property buttons |
| `umbraco-property-value-preset` | Default value templates |
| `umbraco-file-upload-preview` | Upload previews |
| `umbraco-block-editor-custom-view` | Block rendering |

### Rich Text (4 skills)
Tiptap editor customization:

| Skill | Description |
|-------|-------------|
| `umbraco-tiptap-extension` | Core editor behavior |
| `umbraco-tiptap-toolbar-extension` | Toolbar buttons |
| `umbraco-tiptap-statusbar-extension` | Status bar items |
| `umbraco-monaco-markdown-editor-action` | Markdown buttons |

### Backend (4 skills)
Authentication and API integration:

| Skill | Description |
|-------|-------------|
| `umbraco-openapi-client` | **Required for custom API calls** |
| `umbraco-auth-provider` | External login (OAuth) |
| `umbraco-mfa-login-provider` | Two-factor authentication |
| `umbraco-granular-user-permissions` | Fine-grained access |

### Testing (8 skills)
Complete testing pyramid for Umbraco extensions:

| Skill | Description |
|-------|-------------|
| `umbraco-testing` | **Router skill** - Choose the right testing approach |
| `umbraco-unit-testing` | Unit tests with @open-wc/testing |
| `umbraco-mocked-backoffice` | Test in mocked backoffice (no .NET required) |
| `umbraco-e2e-testing` | E2E tests against real Umbraco |
| `umbraco-playwright-testhelpers` | Full testhelpers API reference |
| `umbraco-test-builders` | JsonModels.Builders for test data |
| `umbraco-msw-testing` | MSW handlers for API mocking |
| `umbraco-example-generator` | Generate testable extensions |

**Testing Pyramid:**
```
                ┌─────────────┐
                │   E2E Tests │  ← Real Umbraco, complete workflows
                └─────────────┘
          ┌─────────────────────────┐
          │   Mocked Backoffice     │  ← No backend, realistic UI
          └─────────────────────────┘
    ┌─────────────────────────────────────┐
    │           Unit Tests                │  ← Fast, isolated
    └─────────────────────────────────────┘
```

**Critical:** E2E tests must use `@umbraco/playwright-testhelpers` and `@umbraco/json-models-builders`. Never write raw Playwright tests for Umbraco.

```bash
/umbraco-testing
```

---

## Examples

Complete working examples in the `examples/` folder:

- **Blueprint** - Section + Menu + Dashboard + Workspace
- **TimeDashboard** - 13 extension types working together
- **tree-example** - Settings tree with workspace + **complete testing pyramid** (32 tests across unit, mocked, and E2E)
- **notes-wiki** - Full-stack with C# backend (27 skills)
- **document-type-crud** - E2E testing example with testhelpers

## Usage

Invoke any skill by name:
```
Use the umbraco-dashboard skill to create a new dashboard
```

Or reference in conversation:
```
I need to create a custom tree in the Settings section
```
Claude will automatically use the relevant skills (`umbraco-tree`, `umbraco-conditions`, etc.)

## Project Structure

```
Umbraco-CMS-Backoffice-Skills/
├── .claude-plugin/marketplace.json     # Marketplace manifest
├── plugins/
│   ├── umbraco-backoffice-skills/      # Plugin with 58 extension skills
│   │   ├── .claude-plugin/plugin.json
│   │   └── skills/
│   │       ├── umbraco-dashboard/SKILL.md
│   │       ├── umbraco-tree/SKILL.md
│   │       └── ... (58 skills)
│   └── umbraco-testing-skills/         # Plugin with 8 testing skills
│       ├── .claude-plugin/plugin.json
│       └── skills/
│           ├── umbraco-testing/SKILL.md
│           ├── umbraco-e2e-testing/SKILL.md
│           └── ... (8 skills + examples)
├── examples/                           # Working code examples
├── Umbraco-CMS.Skills/                 # .NET test project
└── .claude/
    ├── commands/                       # Local commands
    └── settings.local.json             # Local permissions
```

## License

MIT

## Credits

Built by Phil W ([@hifi-phil](https://github.com/hifi-phil))

Skills based on [Umbraco CMS](https://umbraco.com/) backoffice documentation.

### Example Attribution

The **TimeDashboard** and **tree-example** examples are based on work by Kevin Jump ([@KevinJump](https://github.com/KevinJump)):
- **TimeDashboard:** [KevinJump/TimeDashboard](https://github.com/KevinJump/TimeDashboard)
- **tree-example:** [KevinJump/Umbraco-Tree-Example](https://github.com/KevinJump/Umbraco-Tree-Example)
- **Blog Series:** [Early Adopter's Guide to Umbraco v14](https://dev.to/kevinjump/series/26505)

These examples demonstrate sections, trees, workspaces, menus, header apps, modals, and server communication patterns for Umbraco backoffice extensions.
