# Changesets

Every user-visible change carries a changeset, so the changelog is a byproduct
of the work rather than archaeology at release time.

```bash
pnpm changeset            # describe the change and pick bump levels
```

What counts as breaking in a design system is not obvious, so it is written
down: see [docs/governance/VERSIONING.md](../../docs/governance/VERSIONING.md).
The two entries that carry the weight — a token change that breaks contrast is
**major**, because an accessibility regression is breaking by definition; and a
bug fix consumers depended on is **minor, documented**, because from the
consumer's seat the distinction is invisible.
