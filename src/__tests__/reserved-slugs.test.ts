import { describe, expect, it } from "vitest";

import { PROD_ORIGINS } from "../origins";
import {
  RESERVED_MINT_SLUGS,
  RESERVED_PROJECT_SLUGS,
  RESERVED_WORKSPACE_SLUGS,
  isReservedProjectSlug,
  isReservedWorkspaceSlug,
  reservedProjectSlugMessage,
} from "../reserved-slugs";

const BOARD_MINT_LIST = [
  "ai",
  "code",
  "settings",
  "info",
  "drafts",
  "s",
  "api",
  "assets",
  "builds",
  "releases",
  "new",
  "import",
  "shares",
  "templates",
  "hello",
];

const PLATFORM_IDENTITY_LIST = [
  "extension",
  "extension-dev",
  "extension-js",
  "extension-land",
  "extension-user-land",
  "extensiondev",
  "extensionjs",
  "extensionland",
  "extensionuserland",
];

describe("isReservedWorkspaceSlug", () => {
  it("refuses a reserved name however it is typed", () => {
    for (const value of ["login", "LOGIN", "  Login  "]) {
      expect(isReservedWorkspaceSlug(value)).toBe(true);
    }
  });

  it("allows an ordinary workspace name", () => {
    for (const value of ["cezaraugusto", "seek-maro", "acme"]) {
      expect(isReservedWorkspaceSlug(value)).toBe(false);
    }
  });

  it("survives empty and junk input without throwing", () => {
    expect(isReservedWorkspaceSlug("")).toBe(false);
    expect(isReservedWorkspaceSlug(undefined as unknown as string)).toBe(false);
  });

  it("covers the console's own literal routes", () => {
    for (const route of [
      "bulk-delete",
      "founders-note",
      "hello",
      "import",
      "new",
      "shares",
      "templates",
    ]) {
      expect(RESERVED_WORKSPACE_SLUGS.has(route)).toBe(true);
    }
  });

  it("covers the sign-in doors www serves or points at its sign-up page", () => {
    for (const door of ["login", "signup", "sign-up", "register", "welcome"]) {
      expect(isReservedWorkspaceSlug(door)).toBe(true);
    }
  });

  /* @invariant
   * THE ENGINE SEGMENTS ARE ROUTES, SO THEY ARE NAMES NOBODY MAY MINT.
   *
   * code.extension.dev spells the browser as the last segment of a workbench
   * address, and `/chromium` and `/firefox` are also whole addresses on their
   * own for the scratch workbench. Before 2026-09-08 neither was reserved,
   * and `/firefox/<project>` was readable both as the engine document and as
   * a workspace called firefox. The routing layer's own list and this one have
   * to name the same segments or the shadow comes back.
   */
  it("covers the engine segments the code workbench routes on", () => {
    for (const engine of ["chromium", "firefox"]) {
      expect(RESERVED_MINT_SLUGS.has(engine)).toBe(true);
      expect(RESERVED_WORKSPACE_SLUGS.has(engine)).toBe(true);
    }
  });

  it("covers the console paths a workspace slug would shadow", () => {
    for (const route of ["store", "stores"]) {
      expect(RESERVED_WORKSPACE_SLUGS.has(route)).toBe(true);
    }
  });

  it("covers the www paths a workspace slug would shadow", () => {
    for (const route of ["connect", "device", "github", "join", "scoreboard"]) {
      expect(RESERVED_WORKSPACE_SLUGS.has(route)).toBe(true);
    }
  });

  it("refuses as a workspace slug the hostname of every app in the fleet", () => {
    const squattable = Object.keys(PROD_ORIGINS).filter(
      (app) => !RESERVED_WORKSPACE_SLUGS.has(app),
    );
    expect(squattable).toEqual([]);
  });

  it("refuses every top-level prefix the registry bucket already owns", () => {
    for (const prefix of ["production", "preview", "development", "test"]) {
      expect(RESERVED_WORKSPACE_SLUGS.has(prefix)).toBe(true);
    }
  });

  it("refuses the platform's own names, one assertion per name", () => {
    for (const slug of PLATFORM_IDENTITY_LIST) {
      expect(RESERVED_WORKSPACE_SLUGS.has(slug), slug).toBe(true);
      expect(isReservedWorkspaceSlug(slug), slug).toBe(true);
    }
  });

  it("refuses the curated template workspace however it is typed", () => {
    for (const value of ["extension-dev", "Extension-Dev", "  EXTENSION-DEV "]) {
      expect(isReservedWorkspaceSlug(value), value).toBe(true);
    }
  });

  it("goes red if the platform identity group is shrunk", () => {
    const held = PLATFORM_IDENTITY_LIST.filter((slug) =>
      RESERVED_WORKSPACE_SLUGS.has(slug),
    );
    expect(held).toHaveLength(9);
  });

  it("leaves the one workspace that already holds an ex-shard name mintable", () => {
    expect(isReservedWorkspaceSlug("extensionboss")).toBe(false);
  });

  it("keeps refusing fleet hostnames that no longer have an origins entry", () => {
    for (const host of ["intelligence"]) {
      expect(Object.keys(PROD_ORIGINS)).not.toContain(host);
      expect(RESERVED_WORKSPACE_SLUGS.has(host)).toBe(true);
    }
  });
});

describe("the mint list the board called irreversible", () => {
  it("names every slug the board reserved, one assertion per name", () => {
    for (const slug of BOARD_MINT_LIST) {
      expect(RESERVED_MINT_SLUGS.has(slug), slug).toBe(true);
    }
  });

  it("reaches the workspace door for every name", () => {
    for (const slug of BOARD_MINT_LIST) {
      expect(RESERVED_WORKSPACE_SLUGS.has(slug), slug).toBe(true);
      expect(isReservedWorkspaceSlug(slug), slug).toBe(true);
    }
  });

  it("goes red when the list is emptied or shrunk", () => {
    expect(RESERVED_MINT_SLUGS.size).toBeGreaterThanOrEqual(
      BOARD_MINT_LIST.length,
    );
  });
});

describe("isReservedProjectSlug", () => {
  it("lets a project take any first-segment name, since it never holds one", () => {
    for (const slug of ["hello", "new", "import", "drafts", "builds", "login", "docs"]) {
      expect(isReservedProjectSlug(slug), slug).toBe(false);
      expect(reservedProjectSlugMessage(slug), slug).toBeNull();
    }
  });

  it("refuses exactly the names a fixed address holds in the project slot", () => {
    expect([...RESERVED_PROJECT_SLUGS].sort()).toEqual([
      "api",
      "assets",
      "catalog",
      "chromium",
      "mocks",
      "settings",
    ]);
  });

  it("refuses a reserved project slug however it is typed", () => {
    for (const value of ["settings", "SETTINGS", "  Catalog  "]) {
      expect(isReservedProjectSlug(value), value).toBe(true);
    }
    expect(isReservedProjectSlug("my-extension")).toBe(false);
    expect(isReservedProjectSlug("")).toBe(false);
  });

  it("names the page that holds the address when it refuses", () => {
    expect(reservedProjectSlugMessage(" Settings ")).toBe(
      'A project cannot be named "settings" because every workspace\'s settings page lives at /<workspace>/settings. Pick another name.',
    );
  });
});
