# VerifyScript contracts

The JSDoc comments of the functions below `src` contain contracts: `@requires` states what a
function needs, and `@ensures` states what it guarantees. VerifyScript proves them for all inputs.

```sh
npm run verify
```

Expected result: `74 verified, 0 diagnostics`.

The contracts cover calendar arithmetic, number and text helpers, unit names, zone properties and
the numeric parts of parsing and formatting. A `@requires` that is narrower than the documentation
names a known limit of the function.
