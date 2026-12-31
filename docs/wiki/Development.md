# Development

## Contribution source of truth

No root `CONTRIBUTING` file was found on `master` during this publication.

Before proposing a change, also review the [README](https://github.com/embeddedos-org/eos-aero/blob/master/README.md). Keep changes scoped, add tests appropriate to the affected behavior, and follow the repository's current automation and review requirements.

## Build and dependency inputs found

`AeroSwift/software/web_app/package.json`, `AeroSwift/software/web_app/pnpm-lock.yaml`.

## Tests found in the default-branch tree

- Web dashboard: `AeroSwift/software/web_app/client/src/**/*.test.ts` (vitest)
- Energy optimizers: `AeroSwift-Personal/software/aeros_ai/test_*.py` and `AeroSwift-Transit/software/aeros_ai/test_*.py` (pytest)

## Documented test commands

```bash
# Web dashboard
cd AeroSwift/software/web_app
pnpm install --frozen-lockfile
pnpm check && pnpm test && pnpm build

# Energy optimizers, from the repository root
pip install numpy pytest
pytest AeroSwift-Personal/software/aeros_ai AeroSwift-Transit/software/aeros_ai
```

CI runs the same checks; see [`.github/workflows`](https://github.com/embeddedos-org/eos-aero/tree/master/.github/workflows).
