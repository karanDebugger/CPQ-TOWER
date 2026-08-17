# Environment and Setup

## Demo mode

The CPQ Control Tower runs in **offline synthetic-demo mode by default**. No Pentair credentials, customer data, production API, database rows, or external AI key are required for the core experience. The server creates a reproducible 10,000-record dataset from a fixed seed and computes the analytics in process.

## Optional platform-managed variables

The managed web environment may inject standard platform variables such as `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY`, `VITE_APP_TITLE`, and analytics settings. The core application does not require them. An optional future LLM implementation may use the server-side built-in AI helper, but the deterministic assistant fallback remains the supported baseline.

Do not place production credentials, Pentair secrets, real customer information, or confidential exports in local files. The platform-managed environment should be used for any future approved integration.

## Local development

Install dependencies with `pnpm install`, then run `pnpm dev`. Run `pnpm check` for TypeScript validation and `pnpm test` for the automated suite.

## Docker development

From the repository root, run `docker compose up`. The Compose file uses `docker/Dockerfile.poc`, builds the frontend and server, and exposes port 3000. The container is self-contained and offline-capable apart from package installation during the image build.

## Production boundary

The Docker artifact is a local PoC run configuration. It is not a production deployment and does not grant access to Pentair systems. Any production adapter must go through approved credentials, data governance, security review, and process-owner authorization.
