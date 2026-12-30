# VerifyScript contracts

The JSDoc comments of the functions below `src` contain contracts: `@requires` states what a
function needs, and `@ensures` states what it guarantees. VerifyScript proves them for all inputs.

```sh
npx verifyscript@0.0.22 check --isolated \
  src/datetime.js src/duration.js src/interval.js \
  src/impl/conversions.js src/impl/diff.js src/impl/formatter.js src/impl/locale.js \
  src/impl/regexParser.js src/impl/tokenParser.js src/impl/util.js \
  src/zones/IANAZone.js src/zones/fixedOffsetZone.js src/zones/invalidZone.js src/zones/systemZone.js
```

Expected result: `73 verified, 0 diagnostics`.

The contracts cover calendar arithmetic, number and text helpers, unit names, zone properties and
the numeric parts of parsing and formatting. A `@requires` that is narrower than the documentation
names a known limit of the function.
