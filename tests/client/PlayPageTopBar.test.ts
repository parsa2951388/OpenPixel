import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { isOnCrazyGames } = vi.hoisted(() => ({
  isOnCrazyGames: vi.fn(() => false),
}));
vi.mock("../../src/client/CrazyGamesSDK", () => ({
  crazyGamesSDK: {
    isOnCrazyGames,
    getUsername: vi.fn(async () => null),
    getUserProfile: vi.fn(async () => null),
    showAuthPrompt: vi.fn(async () => null),
    addAuthListener: vi.fn(),
  },
}));
vi.mock("@openfront/shared/AssetUrls", () => ({
  assetUrl: (path: string) => path,
}));

// Rendering play-page mounts its children too (cosmetic background and nav
// controls), and some reach for browser APIs jsdom doesn't ship.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

import { PlayPage } from "../../src/client/components/PlayPage";

describe("play-page mobile top bar", () => {
  let el: PlayPage;

  async function mount() {
    if (!customElements.get("play-page")) {
      customElements.define("play-page", PlayPage);
    }
    el = document.createElement("play-page") as PlayPage;
    document.body.appendChild(el);
    await el.updateComplete;
  }

  afterEach(() => {
    el?.remove();
    vi.clearAllMocks();
    isOnCrazyGames.mockReturnValue(false);
  });

  const rightSlot = () =>
    Array.from(el.querySelector(".col-start-3")!.children).map((c) =>
      c.tagName.toLowerCase(),
    );

  describe("off CrazyGames", () => {
    beforeEach(mount);

    it("puts the bell/help icons beside the profile menu", () => {
      expect(rightSlot()).toEqual(["nav-utility-icons", "nav-account-menu"]);
    });

    it(
      "constrains the centered wordmark so it cannot collide with utility icons",
      () => {
        const brand = el.querySelector(
          '[role="img"][aria-label="OpenPixel — Pixel Strategy Command"]',
        )!;
        const title = brand.querySelector("span > span")!;
        const subtitle = brand.querySelector("span > span:nth-child(2)")!;
        expect(brand.className).toContain("min-w-0");
        expect(brand.className).toContain("overflow-hidden");
        expect(title.className).toContain("truncate");
        expect(subtitle.className).toContain("truncate");
      },
    );

    it("does not mount the upstream Steam purchase widget on the home page", () => {
      expect(
        el.querySelector("steam-wishlist, steam-wishlist-button"),
      ).toBeNull();
    });
  });

  describe("on CrazyGames", () => {
    beforeEach(async () => {
      isOnCrazyGames.mockReturnValue(true);
      await mount();
    });

    it("renders the same controls — the menu covers their sign-in too", () => {
      // News and Help left the hamburger, so the icons have to be here for
      // CrazyGames players; the profile menu's own "Sign in" item hands off to
      // their SDK prompt, so no platform-specific button is needed.
      expect(rightSlot()).toEqual(["nav-utility-icons", "nav-account-menu"]);
    });
  });

  describe("top strip layout", () => {
    beforeEach(mount);

    it("marks the top strip as group/strip for descendant streaming-live overrides", () => {
      const strip = el.querySelector(".group\\/strip");
      expect(strip).not.toBeNull();
      expect(strip?.className).toContain(
        "lg:has-[.streaming-live]:grid-cols-[2fr_1fr]",
      );

      const streamingNow = strip!.querySelector("streaming-now");
      expect(streamingNow).not.toBeNull();
      expect(strip!.matches(":has(.streaming-live)")).toBe(false);

      streamingNow!.classList.add("streaming-live");
      expect(strip!.matches(":has(.streaming-live)")).toBe(true);
      expect(
        el.querySelector(
          ":where(.group\\/strip):has(.streaming-live) username-input",
        ),
      ).not.toBeNull();
    });
  });
});
