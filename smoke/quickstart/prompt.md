You are running unattended in CI as a weekly smoke test of the Umbraco backoffice skills
plugin. Nobody will answer questions — never ask any; make sensible decisions and keep going.

Run the `umbraco-cms-backoffice-skills:umbraco-quickstart` skill with these arguments:

SmokeSite SmokeExtension --email admin@test.com --password SecurePass1234 --build "<see below>"

What to build (these are fixed acceptance criteria — a separate automated check verifies
them after you finish, so match them exactly):

- A dashboard in the Content section.
- Its tab label is `Smoke` and its `meta.pathname` is `smoke-test`.
- It shows `Hello, <name>!` where `<name>` is the signed-in user's name from the current-user
  context (the admin user is called `Administrator`).
- It has a button labelled `Notify`. Clicking it shows a positive notification whose message
  is `Smoke test passed`.

Rules:
- Work only inside the current working directory. Do not edit the plugin's own files.
- Follow the skills as written. If a step in a skill is wrong or doesn't work, apply the
  smallest workaround, keep going, and record it.
- Stop every Umbraco instance you started before you finish.
- Finish by writing `report.md` in the current working directory with: what you built (file
  list), build result, reviewer findings, browser validation result, and **every problem you
  hit with the skills** (step, what went wrong, workaround). Then print the same report.
