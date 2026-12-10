---
name: umbraco-health-check
description: Implement health checks in Umbraco backoffice using official docs
version: 1.0.0
location: managed
allowed-tools: Read, Write, Edit, WebFetch
---

# Umbraco Health Check

## What is it?
Health Checks in Umbraco allow you to create custom system diagnostics that appear in the Health Check dashboard. They verify that your Umbraco installation and related services are functioning correctly. Health checks can report status, display warnings, and provide actionable recommendations for resolving issues.

## Documentation
Always fetch the latest docs before implementing:

- **Main docs**: https://docs.umbraco.com/umbraco-cms/19.latest/run-in-production/infrastructure-and-ops/health-check
- **Foundation**: https://docs.umbraco.com/umbraco-cms/19.latest/extend-your-project/backoffice-extensions/foundation
- **Extension Registry**: https://docs.umbraco.com/umbraco-cms/19.latest/extend-your-project/backoffice-extensions/extending-overview/extension-registry

## Related Foundation Skills

- **Context API**: When accessing application state
  - Reference skill: `umbraco-context-api`

- **Controllers**: When creating API endpoints for checks
  - Reference skill: `umbraco-controllers`

## Workflow

1. **Fetch docs** - Use WebFetch on the URLs above
2. **Ask questions** - What should be checked? What actions to provide?
3. **Generate files** - Create the C# health check class based on latest docs
4. **Explain** - Show what was created and how to test

## Minimal Example

A custom health check is a **C# class**. Umbraco discovers it by its `[HealthCheck]` attribute
and shows it in **Settings → Health Check**, under its `Group`; no backoffice (TypeScript) code
or manifest is needed.

### Health check (MyServiceHealthCheck.cs)

```csharp
using Umbraco.Cms.Core.HealthChecks;

namespace MyProject.HealthChecks;

[HealthCheck(
    "D5D0B1C2-6E8A-4F3B-9C1D-2A7E4B5F6C80",
    "My custom check",
    Description = "Verifies that the external service my site depends on is reachable.",
    Group = "Services")]
public class MyServiceHealthCheck : HealthCheck
{
    private const string FixActionAlias = "restartService";

    public override async Task<IEnumerable<HealthCheckStatus>> GetStatusAsync()
    {
        bool healthy = await CheckServiceAsync();

        if (healthy)
        {
            return [new HealthCheckStatus("The service is reachable.") { ResultType = StatusResultType.Success }];
        }

        return
        [
            new HealthCheckStatus("The service is not reachable.")
            {
                ResultType = StatusResultType.Warning,
                Actions =
                [
                    new HealthCheckAction(FixActionAlias, Id)
                    {
                        Name = "Restart service",
                        Description = "Attempts to restart the service connection.",
                    },
                ],
            },
        ];
    }

    public override Task<HealthCheckStatus> ExecuteActionAsync(HealthCheckAction action) =>
        Task.FromResult(action.Alias == FixActionAlias
            ? new HealthCheckStatus("Service restarted.") { ResultType = StatusResultType.Success }
            : new HealthCheckStatus($"Unknown action '{action.Alias}'.") { ResultType = StatusResultType.Error });

    private static Task<bool> CheckServiceAsync() => Task.FromResult(true); // your check here
}
```

- `GetStatusAsync()` runs when the group is checked on the dashboard; it may return several statuses.
- Each `HealthCheckAction` is rendered as a button; `ExecuteActionAsync` receives it and matches on `Alias`.
- `StatusResultType`: `Success`, `Warning`, `Error`, `Info`.
- Constructor dependencies (for example `ILocalizedTextService`) are injected.
- For configuration-value checks, inherit `Umbraco.Cms.Core.HealthChecks.Checks.AbstractSettingsCheck` instead.

> **Umbraco 19:** the check methods are async (`GetStatusAsync` / `ExecuteActionAsync`). The docs
> page still shows the older synchronous `GetStatus()` / `ExecuteAction()`; those don't compile
> against Umbraco 19.

### About the `healthCheck` extension type

The backoffice registers its built-in health check groups with the `healthCheck` manifest
(`ManifestHealthCheck` from `@umbraco-cms/backoffice/health-check`). Its `api` must be a
`UmbHealthCheckContext`, which `@umbraco-cms/backoffice` does not export, so you can't build a
custom one with the public API. Write the check in C# as above.

## Best Practices

- Return clear, actionable messages
- Provide fix actions when possible
- Use appropriate result types (Success, Warning, Error, Info)
- Consider performance - health checks run periodically

That's it! Always fetch fresh docs, keep examples minimal, generate complete working code.
