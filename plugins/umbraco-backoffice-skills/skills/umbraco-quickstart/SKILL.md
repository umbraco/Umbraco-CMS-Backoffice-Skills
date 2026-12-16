---
name: umbraco-quickstart
description: Quick setup for Umbraco extension development - creates instance, extension, and registers it
version: 1.1.0
argument-hint: "[UmbracoProjectName] [ExtensionName] [--email admin@example.com] [--password Admin123456] [--build \"what to build\"]"
allowed-tools: Bash, Read, Write, Edit, Glob, Grep
user_invocable: true
---

# Umbraco Quickstart

Sets up everything needed for Umbraco extension development in one command.

## Usage

```bash
# Full setup with custom credentials
/umbraco-quickstart MyUmbracoSite MyExtension --email a@a.co.uk --password Admin123456

# With default credentials (admin@test.com / SecurePass1234)
/umbraco-quickstart MyUmbracoSite MyExtension

# Just Umbraco instance name (will prompt for extension name)
/umbraco-quickstart MyUmbracoSite

# No arguments (will detect existing or prompt for names)
/umbraco-quickstart

# Non-interactive: say what to build up front (no questions, no plan approval)
/umbraco-quickstart MyUmbracoSite MyExtension --build "A dashboard in Content that greets the current user"
```

## Workflow

### 1. Parse arguments

- **First argument**: Umbraco project name (e.g., "MyUmbracoSite")
- **Second argument**: Extension name (e.g., "MyExtension")
- **`--email`** (optional): Admin email (default: `admin@test.com`)
- **`--password`** (optional): Admin password (default: `SecurePass1234`)
- **`--build`** (optional): Description of the extension to build. Turns on **non-interactive
  mode** (see below).

If arguments not provided, check what exists and prompt for missing names.

### Non-interactive mode (`--build`)

When `--build` is given, run the whole workflow without stopping for input — this is how
unattended runs (CI, scheduled smoke tests) use the skill:

- Never ask questions. Use the given names; if a name is missing, derive one from `--build`
  (e.g. `SmokeSite` / `SmokeExtension`). Treat the `--build` text as the user's answer to
  "What would you like to build?" and as the approved requirements. When a sub-skill's
  workflow says "Ask questions", answer them from the `--build` text instead of asking.
  When a sub-skill says to fetch the latest docs and you can't or it would only slow the run,
  checking the APIs against the installed `@umbraco-cms/backoffice` typings in
  `Client/node_modules` is an acceptable substitute. Note it in the report.
- If a reviewer fix would break the `--build` requirements (for example, exact label text),
  don't apply it. List it in the report as deliberately not fixed, with the reason.
- On a version-guard mismatch, stop and report it as a failure instead of asking to continue.
- Do the planning in step 5, but write it to `PLAN.md` in the working directory instead of
  entering plan mode, and do not wait for approval — continue straight to the build.
- Run every Post-Build Validation step. If no browser automation is available, say so in the
  final report rather than printing manual steps as if they had passed.
- Stop any Umbraco instance you started before finishing.
- End with a short report: what was built (files), build result, reviewer findings, browser
  validation result, and every problem hit along the way (including workarounds applied).

### 2. Check what exists

**Version guard (run first):** Before building anything, invoke `umbraco-version-guard`
to confirm the site's Umbraco major matches the major these skills target. On a mismatch,
stop and point the user at the matching skill line — do not generate code.

**Check for Umbraco instance:**
```bash
find . -name "*.csproj" -exec grep -l "Umbraco.Cms" {} \; 2>/dev/null | head -5
```

**Check for extension projects:**
```bash
find . -name "umbraco-package.json" 2>/dev/null | head -10
```

### 3. Take action

**If no Umbraco instance:**
- Use the provided name (first argument) or prompt for one
- Create with `/package-script-writer [ProjectName]`
- Then run `umbraco-version-guard` again: the check in step 2 found no site to compare, so
  this is the first real check of the site you just created

**If no extension:**
- Use the provided name (second argument) or prompt for one
- Create with `/umbraco-extension-template [ExtensionName]`

**If extension not registered:**
- Register with `/umbraco-add-extension-reference [ExtensionName]`

### 4. Warn about optional resources

Check extended workspace (including `/add-dir` directories) and warn if missing:

**If CMS source not found:**
```
⚠ Umbraco CMS source not found in extended workspace.
  For better code generation, add it:
  git clone https://github.com/umbraco/Umbraco-CMS
  /add-dir /path/to/Umbraco-CMS/src/Umbraco.Web.UI.Client
```

**If UUI source not found:**
```
⚠ UUI library source not found in extended workspace.
  For UI component reference, add it:
  git clone https://github.com/umbraco/Umbraco.UI
  /add-dir /path/to/Umbraco.UI/packages/uui
```

**If testing skills not installed:**
```
⚠ Testing skills not installed.
  To add testing capabilities:
  /plugin install umbraco-cms-backoffice-testing-skills@umbraco-backoffice-marketplace
```

### 5. MANDATORY: Enter Plan Mode

**Do NOT proceed to building until this step is complete.** (In non-interactive mode, write
the plan to `PLAN.md` and continue without approval — see "Non-interactive mode" above.)

1. Tell the user setup is complete and show the login credentials
2. Read `PRE-BUILD-PLANNING.md` from the `umbraco-backoffice` skill
3. Ask the user what they want to build

```
✅ Setup complete! Your extension is ready.

Login: admin@test.com / SecurePass1234

What would you like to build? Describe your idea and I'll help you plan the implementation.

Examples:
- "A dashboard that shows recent content changes"
- "A property editor for picking colours"
- "A tree in Settings for managing custom data"
```

When the user describes what they want:

1. **Enter plan mode with `/plan`**
2. Follow the PRE-BUILD-PLANNING.md workflow:
   - Draw ASCII wireframe of the UI
   - Label extension types needed (section, dashboard, workspace, etc.)
   - Identify UUI components
   - Map data flow (contexts, APIs)
3. Identify which sub-skills to invoke
4. **Include these MANDATORY sections in the plan document** (they will be actioned after plan approval):

```markdown
## Pre-Build Setup
- [ ] Load `/umbraco-backoffice` skill for best practices and examples

## Implementation
[Your implementation steps here - skills to invoke, files to create]

## Post-Build Validation (REQUIRED - DO NOT SKIP)

### Step 1: Initial Build
- [ ] Run `npm run build` in extension directory
- [ ] Verify build completes without errors

### Step 2: Code Review
- [ ] Spawn `umbraco-extension-reviewer` agent
- [ ] Fix all Critical/High/Medium severity issues

### Step 3: Rebuild (if fixes were made)
- [ ] Run `npm run build` again
- [ ] Verify build still succeeds

### Step 4: Restart Umbraco
- [ ] Stop the running Umbraco instance by its PID (the background task, or the PID listening
      on its port: `lsof -ti tcp:<port>` / `ss -ltnp`). Don't use `pkill -f <SiteName>`: the
      pattern also matches your own shell and agent command lines.
- [ ] Run `dotnet run` in the background, writing output to a log file
- [ ] Wait for `Application started` in the log and note the HTTPS URL from `Now listening on: …` (login over the HTTP one fails)

### Step 5: Browser Validation
Check if browser automation is available (any of: `dev-browser` skill, Playwright MCP, Claude computer use).

If validating with **Claude-in-Chrome** (`mcp__claude-in-chrome` tools): load the
`umbraco-chrome-navigation` skill first — the backoffice is Lit/shadow-DOM, so the built-in
find/read_page tools and raw screenshots are unreliable; that skill provides the
shadow-DOM-piercing helpers and navigation playbook needed to validate it.

If browser automation IS available:
- [ ] Navigate to backoffice login (`<HTTPS URL from "Now listening on">/umbraco`; the port is assigned per site, so never assume one)
- [ ] Login with credentials
- [ ] Navigate to extension location
- [ ] Verify: no console errors, UI renders, interactions work (for notifications, see
      "Notifications" in the `umbraco-backoffice` skill's POST-BUILD-VALIDATION.md: toasts close
      quickly and their text is in nested shadow DOM)
- [ ] Take screenshot of working extension

If NO browser automation available, output manual testing steps for user.
```

5. Exit plan mode only when wireframe AND all validation sections are in the plan

**⚠️ Do NOT generate code until planning is complete and approved by the user.**


## Goal

Get the user to a working, validated extension. Follow the workflow: PLAN → BUILD → VALIDATE. Don't just report - take action.

## Default Credentials

When creating an Umbraco instance, these defaults are used:

- **Email:** `admin@test.com`
- **Password:** `SecurePass1234`

These are safe for local development and don't contain special characters that cause escaping issues.

## Example

```bash
/umbraco-quickstart MyUmbracoSite MyDashboard
```

This will:
1. Create Umbraco instance (e.g. "MyUmbracoSite") if not exists
2. Create extension (e.g. "MyDashboard")
3. Register the extension with the Umbraco project
4. Warn about missing CMS/UUI source if applicable
5. Enter plan mode to design the extension (wireframe, extension types, validation steps)
6. Build using identified sub-skills
7. Run `npm run build`
8. Run `umbraco-extension-reviewer` and fix issues
9. Rebuild if fixes were made
10. Restart Umbraco
11. Browser validation (automatic if browser automation available, manual steps otherwise)

**Login with:** `admin@test.com` / `SecurePass1234`
