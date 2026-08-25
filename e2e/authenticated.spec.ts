import { expect, test } from "@playwright/test";
import {
  getSyntheticUser,
  type SyntheticTestRole,
} from "./fixtures/synthetic-users";

const role = (process.env.E2E_ROLE ?? "auditor") as SyntheticTestRole;
const syntheticUser = getSyntheticUser(role);

test.describe("authenticated synthetic CPQ Control Tower", () => {
  test("loads the dashboard with explicit synthetic scope and KPI denominator", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByText("SYNTHETIC DATA")).toBeVisible();
    await expect(page.getByText(/10,000 total records/)).toBeVisible();
    await expect(page.getByText(/Active KPI scope: 76 records/)).toBeVisible();
  });

  test("preserves role-aware control navigation contract", async ({ page }) => {
    await page.goto("/");
    const controls = page.getByRole("button", { name: "Control rules" });
    if (syntheticUser.expectedControlNavigation === "visible")
      await expect(controls).toBeVisible();
    else await expect(controls).toHaveCount(0);
  });

  test("supports explorer navigation and server-side pagination surface", async ({
    page,
  }) => {
    await page.goto("/?view=explorer");
    await expect(
      page.getByRole("heading", { name: "Quote explorer" })
    ).toBeVisible();
    await expect(page.getByText(/records in view/)).toBeVisible();
  });

  test("allows an authorized synthetic exception transition", async ({
    page,
  }) => {
    test.skip(syntheticUser.expectedExceptionMutation !== "allowed");
    const response = await page.request.post(
      "/api/trpc/production.exceptionTransition",
      {
        data: {
          json: {
            externalId: `e2e-${Date.now()}`,
            quoteId: "Q-000001",
            from: "OPEN",
            to: "TRIAGED",
            reason: "E2E synthetic authorization check",
            correlationId: `e2e-${Date.now()}-correlation`,
          },
        },
      }
    );
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.result?.data?.json?.persisted).toBeDefined();
  });

  test("allows an authorized synthetic control-version mutation", async ({
    page,
  }) => {
    test.skip(syntheticUser.expectedExceptionMutation !== "allowed");
    const response = await page.request.post(
      "/api/trpc/production.controlVersionPersist",
      {
        data: {
          json: {
            controlId: "E2E-CONTROL",
            versionId: `E2E-CONTROL-v-${Date.now()}`,
            version: 1,
            lifecycle: "DRAFT",
            definition: "synthetic field is present",
            threshold: null,
            severity: "Warning",
            owner: "synthetic-admin",
            rationale: "E2E synthetic authorization check",
            effectiveAt: null,
            reviewAt: null,
            approvedAt: null,
            approvedBy: null,
          },
        },
      }
    );
    expect(response.ok()).toBeTruthy();
  });

  test("rejects an unauthorized synthetic control-version mutation", async ({
    page,
  }) => {
    test.skip(syntheticUser.expectedExceptionMutation !== "forbidden");
    const response = await page.request.post(
      "/api/trpc/production.controlVersionPersist",
      {
        data: {
          json: {
            controlId: "E2E-CONTROL",
            versionId: `E2E-CONTROL-v-${Date.now()}`,
            version: 1,
            lifecycle: "DRAFT",
            definition: "synthetic field is present",
            threshold: null,
            severity: "Warning",
            owner: "synthetic-auditor",
            rationale: "E2E synthetic authorization check",
            effectiveAt: null,
            reviewAt: null,
            approvedAt: null,
            approvedBy: null,
          },
        },
      }
    );
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.error?.json?.data?.code ?? body.error?.data?.code).toBe(
      "FORBIDDEN"
    );
  });

  test("rejects an unauthorized synthetic exception transition", async ({
    page,
  }) => {
    test.skip(syntheticUser.expectedExceptionMutation !== "forbidden");
    const response = await page.request.post(
      "/api/trpc/production.exceptionTransition",
      {
        data: {
          json: {
            externalId: `e2e-${Date.now()}`,
            quoteId: "Q-000001",
            from: "OPEN",
            to: "TRIAGED",
            reason: "E2E synthetic authorization check",
            correlationId: `e2e-${Date.now()}-correlation`,
          },
        },
      }
    );
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.error?.json?.data?.code ?? body.error?.data?.code).toBe(
      "FORBIDDEN"
    );
  });
});
