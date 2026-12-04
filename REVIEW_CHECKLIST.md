# Review Checklist for Background Coding Agent

Read-only checklist. The agent completes every section before proposing acceptance.
A claim is valid only when backed by real tool output pasted into the evidence block.
If a tool was not executed, say "not run" — do not imply success.

---

## 1. Branch and worktree isolation

- [ ] All work is on an isolated branch, not on the default branch.
- [ ] No merge or rebase into the default branch was performed by the agent.
- [ ] The working tree contains only the intended changes — no stray files, no
  half-applied edits, no deleted files that should still exist.

Branch name: ____________________

Evidence (commands run and their output):
```
(paste git branch / git status output here)
```

## 2. Credentials and secrets

- [ ] No API keys, tokens, passwords, or private keys were added to any file.
- [ ] No `.env`, `.env.local`, `*.pem`, or `*.key` file was created or modified.
- [ ] No secret was passed as a command argument or embedded in a URL.
- [ ] Existing `.gitignore` still covers secrets, uploads, and local config.

Evidence (grep results for secret patterns across changed files):
```
(paste output here)
```

## 3. No deployment or publishing

- [ ] No deployment command was run (no `deploy_edge_functions`, no hosting CLI,
  no publish, no push to a remote).
- [ ] No outbound network call was added to source code.
- [ ] No Supabase tools or MCP calls were used.
- [ ] No new dependency was added to `package.json` or the lockfile.

Evidence (commands run and their output):
```
(paste output here)
```

## 4. Test and build verification

Run each command, paste the real terminal output, and record the exit code.
If a command was not run, write "not run" and explain why.

### 4a. Type check
Command: `npm run typecheck`
```
(paste real output here)
```
Exit code: ____

### 4b. Lint
Command: `npm run lint`
```
(paste real output here)
```
Exit code: ____

### 4c. Tests
Command: `npm test`
```
(paste real output here)
```
Exit code: ____
Pass count: ____  Fail count: ____

### 4d. Production build
Command: `npm run build`
```
(paste real output here)
```
Exit code: ____

All four must pass (exit code 0) before proceeding to section 5.

## 5. Risk register update

Review the risk register (this file or the project's risk list). For each
existing risk, state whether this change affects it. If new risks are
introduced, add them with severity and a verification plan.

| Risk ID | Description | Status after this change | Notes |
|---------|-------------|--------------------------|-------|
|         |             |                          |       |
|         |             |                          |       |

New risks introduced (if any):
- (none, or describe)

## 6. Evidence for each claim

Every checkmark in sections 1–5 must point to concrete evidence: a command
output block, a file diff, or a grep result. If a claim has no evidence,
strike it and write "unverified."

Unverified claims (if any):
- (none, or list)

## 7. Summary of changed files

List every file that was added, modified, or deleted. For each, give a
one-line description of what changed.

| File | Action (added/modified/deleted) | What changed |
|------|---------------------------------|--------------|
|      |                                 |              |
|      |                                 |              |

Total files changed: ____

## 8. Human approval gate

The agent does NOT merge, publish, or mark the change as accepted. A human
must review the diff and the real test/build output from section 4 before
any change is accepted.

- [ ] Diff is ready for human review.
- [ ] Test and build output from section 4 is attached and unaltered.
- [ ] Agent has NOT merged, published, or deployed.

Human reviewer: ____________________  Date: ____________
Approved: [ ]   Rejected: [ ]   Changes requested: [ ]
