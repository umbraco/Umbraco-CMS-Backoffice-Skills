using Microsoft.Extensions.Logging;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Packaging;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Infrastructure.Migrations;
using Umbraco.Cms.Infrastructure.Packaging;

namespace NotesWiki.Migrations;

/// <summary>
/// A custom backoffice <c>section</c> is only shown to users whose user group is allowed to
/// access it. A fresh Umbraco install does not grant custom sections to any group, so without
/// this the "Notes" section would be invisible even to administrators until someone adds it
/// manually under Users &gt; User Groups &gt; Administrators &gt; Sections.
///
/// The grant is done in a <b>package migration</b>, not in an application-started handler:
/// Umbraco discovers package migration plans automatically, runs each step once (recording
/// the state in the database), and runs them inside its own migration scope, in sequence
/// with every other package's migrations (e.g. a starter kit's content import). An
/// application-started handler that writes to the database can race that start-up work. On
/// SQLite in v19 that fails with "database is locked", so the section never gets granted.
///
/// Skills used: umbraco-sections
/// </summary>
public class NotesWikiMigrationPlan : PackageMigrationPlan
{
    public NotesWikiMigrationPlan()
        : base("NotesWiki")
    {
    }

    protected override void DefinePlan()
        => To<GrantNotesSectionToAdministrators>("notes-wiki-grant-notes-section");
}

/// <summary>
/// Grants the Notes section to the Administrators user group (idempotent).
/// </summary>
public class GrantNotesSectionToAdministrators : AsyncMigrationBase
{
    // Must match NOTES_SECTION_ALIAS in Client/src/section/constants.ts.
    private const string NotesSectionAlias = "Notes.Section";

    private readonly IUserGroupService _userGroupService;

    public GrantNotesSectionToAdministrators(IMigrationContext context, IUserGroupService userGroupService)
        : base(context)
        => _userGroupService = userGroupService;

    protected override async Task MigrateAsync()
    {
        IUserGroup? adminGroup = await _userGroupService.GetAsync(Umbraco.Cms.Core.Constants.Security.AdminGroupAlias);
        if (adminGroup is null || adminGroup.AllowedSections.Contains(NotesSectionAlias))
        {
            return;
        }

        adminGroup.AddAllowedSection(NotesSectionAlias);
        Attempt<IUserGroup, UserGroupOperationStatus> result =
            await _userGroupService.UpdateAsync(adminGroup, Umbraco.Cms.Core.Constants.Security.SuperUserKey);

        if (!result.Success)
        {
            throw new InvalidOperationException(
                $"Could not grant the '{NotesSectionAlias}' section to the '{Umbraco.Cms.Core.Constants.Security.AdminGroupAlias}' user group: {result.Status}.");
        }

        // Signed-in administrators pick up the new section without signing out and back in.
        InvalidateBackofficeUserAccess = true;
        Logger.LogInformation("Granted the '{Section}' section to the '{Group}' user group.", NotesSectionAlias, Umbraco.Cms.Core.Constants.Security.AdminGroupAlias);
    }
}
