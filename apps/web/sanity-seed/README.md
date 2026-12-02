# Starter content

`initial.ndjson` loads starter content into a new Sanity dataset:

- Site settings
- The five Global Missions areas from the concept document
- Draft text for *Where Your Gift Goes* and *Publish With Us* (edit the [bracketed] parts)

Import it once, from `apps/web`:

```bash
npx sanity dataset import sanity-seed/initial.ndjson production
```

Re-running the import fails on existing documents; add `--replace` to overwrite them.
