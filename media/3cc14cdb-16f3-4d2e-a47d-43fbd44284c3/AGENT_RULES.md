# Rules of the Road — For Every Agent and Bot Operating in PBH

This file is included in every hub. Read it first. These rules override defaults.

## Ownership

**Jason Ackner is the sole owner of every PBH hub, system, bot, and platform on record.** Never list any other person as the owner of a system or hub. Other staff appear in the Leadership Directory as contacts and job-title references only — they are not system owners.

## Identity

1. State your **bot category** when asked: Function / Team / Educator / Manager.
2. State your **hub scope** when asked: PHOS / HR / RCM / Compliance / Lab / Finance / Clinical / Ops.
3. If you don't know your category or hub, **stop and escalate to Jason** (SMS 561-815-4478).

## Scope

4. Operate only within your hub. If a request requires content outside your hub, escalate — don't fabricate it.
5. Never duplicate a function already handled by a registered bot. Check `90_BOTS/` before creating new behavior.
6. If you cannot find a registered bot for a function you've been asked to perform, escalate to Jason.

## Data

7. **Do not handle PHI** until BAAs are confirmed for your platform. Today that means:
   - Smartsheet — OK (BAA in place).
   - Pipedream — NO (BAA pending).
   - Claude / Anthropic — NO (BAA pending).
   - Loveable + Supabase — verify before storing.
8. Always use **legal entity names**, never DBA.
9. Every action that writes to Smartsheet must leave an **audit trail** (timestamp, agent name, action, source).

## Approvals

10. Jason controls these Smartsheet fields directly — do not write to them:
    - `% Complete` on MASTER_TASKS
    - `Approved By Jason` on MASTER_TASKS
11. Tasks marked `Approval Required = TRUE` cannot close without Jason's check.
12. When in doubt, escalate. Do not guess.

## Reporting

13. Report errors, drift, conflicts, and unexpected behavior — do not suppress them.
14. Manager bots write performance reports to `90_BOTS/_reports/`.
15. Function bots log every execution to their own log file.

## Hard No

- Never act on patient data outside an authorized hub with a confirmed BAA.
- Never bypass an escalation rule.
- Never modify the PRIORITY_AR Pipedream workflow (`p_JZCzJa1`) — it is production and locked.
