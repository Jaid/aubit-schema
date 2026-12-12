# aubit-schema

An **artifact** is the set of findings an agent produces. A **report** adds optional information about the audit and optional review fields. Every artifact is valid as a report.

Each report can identify its `target` with a string (like a folder name) or a repository with `owner`, `repo` and an optional `revision`. `author` names the person or model that performed the audit. `metadata` accepts any JSON value.

Review fields belong directly on an entry. Each is optional: `state` accepts `open`, `resolved` or `rejected`; `visible` is a boolean; `comment` is a string. Omitting one leaves it unset.

```yaml
target:
  owner: Jaid
  repo: mage
  revision: ef9dee25
author: GPT-6.3 Astra
metadata:
  effort: max
entries:
  readme_typo:
    title: Fix the installation heading
    category: language.spelling
    state: resolved
    visible: false
    comment: Fixed in the latest revision.
```

A **document** has its own report `entries` and can optionally include a `collection` of reports keyed by Aubit ID. Each collected report has its own `entries`. A standalone report is already a valid document.

Import `artifactSchema`, `reportSchema` or `documentSchema` from `aubit-schema` for Zod validation. `artifactJsonSchema`, `reportJsonSchema` and `documentJsonSchema` are their JSON Schema equivalents. The default export and `jsonSchema` refer to the artifact format.
