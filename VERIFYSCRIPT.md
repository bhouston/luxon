# VerifyScript contracts

The JSDoc comments of the functions below `src` contain contracts: `@requires` states what a
function needs, and `@ensures` states what it guarantees. The check uses the stated preconditions.

```sh
npm ci --ignore-scripts
npm run verify
```

The batch review verified 67 of the 74 tracked contract proofs. The remaining 7 proofs are still unresolved.

The contracts cover calendar arithmetic, number and text helpers, unit names, zone properties and
the numeric parts of parsing and formatting. A `@requires` that is narrower than the documentation
names a known limit of the function.
