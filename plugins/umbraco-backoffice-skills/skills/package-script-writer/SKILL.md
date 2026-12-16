---
name: package-script-writer
description: Generate Umbraco CMS installation scripts using the Package Script Writer CLI
user_invocable: true
---

# Package Script Writer (psw)

Generate and run Umbraco CMS installation scripts using the `psw` CLI tool.

## Workflow

1. **Check if PSW CLI is installed:**
   ```bash
   psw --version
   ```

   If command not found, the .NET tools path may not be in PATH. Try:
   - **Linux/Mac:** `export PATH="$PATH:$HOME/.dotnet/tools" && psw --version`
   - **Windows:** `%USERPROFILE%\.dotnet\tools\psw --version`

2. **If not installed, install it:**
   ```bash
   dotnet tool install --global PackageScriptWriter.Cli
   ```

3. **Then run the psw command** (see below)

## Non-Interactive Usage (Claude Code)

**This is the command to use:**

```bash
export PATH="$PATH:$HOME/.dotnet/tools"
# Newest stable Umbraco 18.x template and Clean 8.x starter kit (Clean 8 is the Umbraco 18 build)
TPL=$(curl -s https://api.nuget.org/v3-flatcontainer/umbraco.templates/index.json | grep -oE '"18\.[0-9]+\.[0-9]+"' | tr -d '"' | tail -1)
CLEAN=$(curl -s https://api.nuget.org/v3-flatcontainer/clean/index.json | grep -oE '"8\.[0-9]+\.[0-9]+"' | tr -d '"' | tail -1)
psw -d -n ProjectName -s ProjectName -u --database-type SQLite --admin-email admin@test.com --admin-password SecurePass1234 -t "Umbraco.Templates|$TPL" -k "clean|$CLEAN" --auto-run
```

**Always pin `-t` and `-k` to Umbraco 18**, the major these skills target. Without `-t`, psw
installs the newest `Umbraco.Templates`, which is a later major, and `umbraco-version-guard` then
rejects the site. `-d` also adds the Clean starter kit; unpinned it resolves to a build for a
later major and the restore fails with `NU1107`. Keep both flags in every psw command below.

Run this with `run_in_background: true` since Umbraco is a long-running web server.

**Critical flags:**
- `-d` - **REQUIRED** - generates the full installation script (without this, only `dotnet run` is generated which fails)
- `-u` - use unattended install defaults
- `--auto-run` - execute the script immediately
- Never combine `-o` with `--auto-run` (truncates the script)

**Default credentials:** `admin@test.com` / `SecurePass1234`

## With Packages

```bash
psw -d -n ProjectName -s ProjectName -u --database-type SQLite --admin-email admin@test.com --admin-password "SecurePass1234" -p "uSync,Umbraco.Forms" -t "Umbraco.Templates|$TPL" -k "clean|$CLEAN" --auto-run
```

With specific versions:
```bash
psw -d -n ProjectName -s ProjectName -u --database-type SQLite --admin-email admin@test.com --admin-password "SecurePass1234" -p "uSync|18.0.0,Umbraco.Forms|18.0.0" -t "Umbraco.Templates|$TPL" -k "clean|$CLEAN" --auto-run
```

## IMPORTANT
Do not use characters that are escapable in passwords or usernames

**Global side effect:** the generated script runs `dotnet new install Umbraco.Templates --force`,
which replaces the machine-wide `Umbraco.Templates` with the pinned 18.x version. Tell the user
before running it if they rely on a different template version (for example for another major).

## Key Options

| Flag | Description |
|------|-------------|
| `-d, --default` | **REQUIRED** - generates full installation script |
| `-n, --project-name` | Project name |
| `-s, --solution` | Solution name |
| `-u, --unattended-defaults` | Use unattended install defaults |
| `--database-type` | SQLite, LocalDb, SQLServer, SQLAzure, SQLCE |
| `--admin-email` | Admin email for unattended install |
| `--admin-password` | Admin password for unattended install |
| `--auto-run` | Execute the generated script |
| `-p, --packages` | Comma-separated packages (e.g., "uSync,Umbraco.Forms") |
| `-t, --template-package` | Umbraco template with optional version |
| `-da, --delivery-api` | Enable Content Delivery API |

## Waiting for Umbraco to Start

Run the command in the background with its output going to a log file, then wait for the log
to say the site is up. The port is assigned per site, so read it from the log rather than
assuming one:

```bash
# psw.log is the file the background command writes to
timeout 300 bash -c 'until grep -q "Application started" psw.log; do sleep 3; done'
sed -n 's/.*Now listening on: \(https:.*\)/\1/p' psw.log | head -1   # e.g. https://localhost:44356
```

The site listens on an HTTPS and an HTTP URL. Use the HTTPS one: backoffice login over HTTP
fails with `ID2083: This server only accepts HTTPS requests`.

During the first start, the log may show `SQLite Error 14: unable to open database file`
warnings before the unattended install creates the database. They are harmless if the site
then starts.

## Other Commands

```bash
psw versions              # Show Umbraco versions with support status
psw history list          # Show recent scripts
psw history rerun 1       # Re-run script #1
psw --clear-cache         # Clear cached API responses
```
