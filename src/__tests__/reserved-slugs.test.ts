import { describe, expect, it } from "vitest";

import { PROD_ORIGINS } from "../origins";
import {
  RESERVED_MINT_SLUGS,
  RESERVED_PROJECT_SLUGS,
  RESERVED_WORKSPACE_SLUGS,
  isReservedProjectSlug,
  isReservedWorkspaceSlug,
  newNameRefusal,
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
    for (const door of ["login", "sign-in", "signup", "sign-up", "register", "welcome"]) {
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
    for (const route of ["connect", "device", "github", "join", "ported", "scoreboard"]) {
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

  it("keeps refusing fleet hostnames that have no origins entry", () => {
    for (const host of ["intelligence", "sessions"]) {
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

describe("newNameRefusal", () => {
  it("refuses sign-in, payment and trust words for every kind of name", () => {
    for (const kind of ["username", "workspace", "project"] as const) {
      for (const value of ["billing", "verify", "oauth", "SSO", "dmca", "noreply", "password", "invoice"]) {
        expect(newNameRefusal(value, kind), `${kind} ${value}`).toBe("trust");
      }
    }
  });

  it("refuses third-party brands for every kind of name", () => {
    for (const kind of ["username", "workspace", "project"] as const) {
      for (const value of ["google", "chrome", "stripe", "openai", "anthropic", "claude", "github"]) {
        expect(newNameRefusal(value, kind), `${kind} ${value}`).toBe("brand");
      }
    }
  });

  it("refuses lookalikes of our own name for people and workspaces, never for a project", () => {
    for (const value of ["extensi0n", "ext3nsion-dev", "extensl0ndev", "extension--dev", "extensiondev-support", "extension-dev-team"]) {
      expect(newNameRefusal(value, "workspace"), value).toBe("lookalike");
      expect(newNameRefusal(value, "username"), value).toBe("lookalike");
      expect(newNameRefusal(value, "project"), value).toBeNull();
    }
  });

  it("refuses the browser makers, big brands and staff-like words Cezar named, exactly and not as part of a name", () => {
    for (const value of ["opera", "brave", "samsung", "amazon", "meta"]) {
      expect(newNameRefusal(value, "project"), value).toBe("brand");
    }
    for (const value of ["staff", "official", "root", "system"]) {
      expect(newNameRefusal(value, "username"), value).toBe("trust");
    }
    for (const value of ["google-support", "brave-tabs", "metadata", "rooted"]) {
      expect(newNameRefusal(value, "username"), value).toBeNull();
    }
  });

  it("refuses a person or workspace name that carries our name anywhere, or spells a brand or trust word with lookalikes", () => {
    for (const value of ["the-extensiondev", "official-extensiondev", "extensionjs-team", "extensionland-support", "xtensiondev"]) {
      expect(newNameRefusal(value, "workspace"), value).toBe("lookalike");
    }
    for (const [value, refusal] of [["g00gle", "brand"], ["paypa1", "brand"], ["cl4ude", "brand"], ["l0gin", "trust"], ["bi11ing", "trust"]] as const) {
      expect(newNameRefusal(value, "username"), value).toBe(refusal);
      expect(newNameRefusal(value, "project"), value).toBeNull();
    }
  });

  it("allows ordinary names, including ones that only contain a refused word", () => {
    for (const value of ["acme", "cezaraugusto", "chrome-tab-saver", "github-notifier", "my-extension", "extensions", "pay-later-app"]) {
      expect(newNameRefusal(value, "workspace"), value).toBeNull();
      expect(newNameRefusal(value, "project"), value).toBeNull();
    }
  });

  it("leaves the routing lists alone, so an existing holder keeps its address", () => {
    for (const value of ["google", "billing", "stripe"]) {
      expect(isReservedWorkspaceSlug(value)).toBe(false);
      expect(isReservedProjectSlug(value)).toBe(false);
    }
  });
});
