import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import "./CosmeticBackground";
import "./JingleJamBanner";
import "./NavAccountMenu";
import "./NavUtilityIcons";
import "./NewsBox";
import "./SteamWishlist";
import "./StreamingNow";

@customElement("play-page")
export class PlayPage extends LitElement {
  createRenderRoot() {
    return this;
  }

  render() {
    return html`
      <div
        id="page-play"
        class="flex flex-col gap-2 w-full px-0 lg:px-4 min-h-0 pb-[env(safe-area-inset-bottom)]"
      >
        <token-login class="absolute"></token-login>
        <rewards-modal class="absolute"></rewards-modal>

        <!-- Mobile: Fixed top bar -->
        <div
          class="openpixel-mobile-header lg:hidden fixed left-0 right-0 top-[var(--top-ad-height,0px)] z-40 pt-[env(safe-area-inset-top)] bg-surface border-b border-white/10"
        >
          <div
            class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center h-14 px-2 gap-2"
          >
            <button
              id="hamburger-btn"
              class="col-start-1 justify-self-start h-10 shrink-0 aspect-[4/3] flex text-white/90 rounded-md items-center justify-center transition-colors"
              data-i18n-aria-label="main.menu"
              aria-expanded="false"
              aria-controls="sidebar-menu"
              aria-haspopup="dialog"
              data-i18n-title="main.menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-8"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </button>

            <div
              class="col-start-2 flex items-center justify-center min-w-0 gap-1.5"
              role="img"
              aria-label="OpenPixel — Pixel Strategy Command"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 64 64"
                class="h-[34px] w-[34px] shrink-0 drop-shadow-[0_0_9px_rgba(87,220,205,.18)]"
                shape-rendering="crispEdges"
                aria-hidden="true"
              >
                <path
                  d="M17 3h30l14 10v21L50 49 32 61 14 49 3 34V13z"
                  fill="#0d2b37"
                  stroke="#65d9d3"
                  stroke-width="2.5"
                />
                <path
                  d="M19 9h26l9 7v17L44 45 32 54 20 45 10 33V16z"
                  fill="#0b1c2a"
                  stroke="#e9c17b"
                  stroke-width="1.5"
                />
                <g fill="#72e6dd">
                  <rect x="21" y="18" width="8" height="28" />
                  <rect x="29" y="18" width="17" height="8" />
                  <rect x="29" y="29" width="14" height="8" />
                  <rect x="40" y="24" width="7" height="7" />
                </g>
                <g fill="#f1c47d">
                  <rect x="9" y="15" width="5" height="5" />
                  <rect x="50" y="15" width="5" height="5" />
                  <rect x="12" y="40" width="5" height="5" />
                  <rect x="47" y="40" width="5" height="5" />
                </g>
              </svg>
              <span class="flex min-w-0 flex-col items-start leading-none">
                <span class="whitespace-nowrap text-[13px] font-black tracking-[.08em] text-slate-50">
                  OPEN <span class="text-amber-300">PIXEL</span>
                </span>
                <span class="mt-1 whitespace-nowrap text-[5px] font-bold tracking-[.19em] text-cyan-100/55">
                  PIXEL STRATEGY COMMAND
                </span>
              </span>
            </div>

            <!-- Right slot: bell, help, settings and the profile control. The menu is
                 the account affordance on every platform now — on CrazyGames
                 its "Sign in" item hands off to their SDK prompt. -->
            <div
              class="col-start-3 justify-self-end shrink-0 flex items-center gap-0.5"
            >
              <nav-utility-icons size="mobile"></nav-utility-icons>
              <nav-account-menu variant="mobile"></nav-account-menu>
            </div>
          </div>
        </div>

        <!-- Mobile top-bar clearance; the fixed navigation stays above this content. -->
        <div class="lg:hidden h-[calc(env(safe-area-inset-top)+56px)]"></div>

        <!-- OpenPixel strategic theatre: original vector artwork, independent of map assets. -->
        <section class="openpixel-theatre" aria-labelledby="openpixel-theatre-title">
          <div class="openpixel-theatre__topline">
            <span class="openpixel-theatre__eyebrow" data-i18n="openpixel_home.eyebrow"></span>
            <span class="openpixel-theatre__online">
              <span class="openpixel-theatre__online-dot" aria-hidden="true"></span>
              <span data-i18n="openpixel_home.system_online"></span>
            </span>
          </div>

          <div class="openpixel-theatre__map" aria-hidden="true">
            <svg viewBox="0 0 640 320" role="presentation" focusable="false">
              <defs>
                <linearGradient id="openpixel-land" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#6ce8dd" stop-opacity=".2"></stop>
                  <stop offset="100%" stop-color="#3b9eb1" stop-opacity=".035"></stop>
                </linearGradient>
                <linearGradient id="openpixel-border" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#85fff0"></stop>
                  <stop offset="100%" stop-color="#3ba9bd"></stop>
                </linearGradient>
              </defs>
              <g class="openpixel-theatre__radar">
                <circle cx="318" cy="158" r="72"></circle>
                <circle cx="318" cy="158" r="112"></circle>
                <circle cx="318" cy="158" r="150" stroke-dasharray="3 9"></circle>
                <path d="M318 18V298M178 158H458" stroke-dasharray="2 12"></path>
              </g>
              <path class="openpixel-theatre__coast" d="M82 130 116 113 157 118 179 82 226 64 252 42 285 55 317 43 346 66 385 65 410 86 451 91 475 116 468 144 492 164 470 190 443 188 426 218 392 212 366 238 330 231 304 247 278 232 250 242 224 220 193 222 177 196 148 189 136 162 106 164Z"></path>
              <path class="openpixel-theatre__coast-detail" d="M118 131 166 130 193 96 233 82 259 65 284 76 316 66 349 87 388 86 418 105 451 110M154 173 190 177 211 205 246 208 273 228 304 218 333 231 360 211 390 216 413 193 448 194"></path>
              <g class="openpixel-theatre__target">
                <circle cx="318" cy="158" r="36"></circle>
                <circle cx="318" cy="158" r="8"></circle>
                <path d="M318 108V126M318 190V208M268 158H286M350 158H368"></path>
              </g>
              <circle class="openpixel-theatre__marker" cx="230" cy="115" r="5"></circle>
              <circle class="openpixel-theatre__marker openpixel-theatre__marker--gold" cx="405" cy="91" r="4"></circle>
              <circle class="openpixel-theatre__marker" cx="438" cy="208" r="5"></circle>
              <circle class="openpixel-theatre__marker openpixel-theatre__marker--gold" cx="318" cy="158" r="7"></circle>
            </svg>
          </div>

          <div class="openpixel-theatre__status">
            <span class="openpixel-theatre__status-label" data-i18n="openpixel_home.status_label"></span>
            <strong data-i18n="openpixel_home.status_ready"></strong>
            <span class="openpixel-theatre__progress" aria-hidden="true"><span></span></span>
          </div>

          <div class="openpixel-theatre__coordinates">
            <strong>OP / 001</strong>
            <span data-i18n="openpixel_home.network_name"></span>
          </div>
          <div class="openpixel-theatre__corner-mark" aria-hidden="true">PX—01</div>
        </section>

        <!-- Top strip: news + identity on the left, Streaming Now on the right. The 2fr/1fr
             split only exists while the panel is live (.streaming-live via has-[]) —
             otherwise the left column takes the full row. -->
        <div
          class="group/strip w-full pb-4 lg:pb-0 sm:compact:pb-0 flex flex-col gap-4 sm:-mx-4 sm:w-[calc(100%+2rem)] lg:mx-0 lg:w-full lg:grid lg:grid-cols-1 lg:has-[.streaming-live]:grid-cols-[2fr_1fr] lg:gap-4 lg:items-stretch"
        >
          <!-- Jingle Jam (GOSH Charity), 1–14 Dec: full width above news and identity.
               Hidden unless /jinglejam.json says otherwise. -->
          <jj-banner class="block lg:col-span-full min-w-0"></jj-banner>

          <!-- Left column: news banner + identity row, stacked tight. -->
          <div class="flex flex-col gap-2 min-w-0">
            <!-- Off on compact screens (see styles.css), like Streaming Now. -->
            <news-box class="compact:hidden"></news-box>

            <!-- Identity row: username over the currently selected cosmetic background. -->
            <div
              class="relative bg-surface border-y border-white/10 overflow-visible flex items-center sm:min-h-[60px] sm:compact:min-h-[45px] sm:flex-1 sm:z-20 sm:border-y-0 sm:rounded-xl"
            >
              <!-- Selected skin/pattern fills the bubble like the player's territory in game. -->
              <cosmetic-background
                class="absolute inset-0 z-0 overflow-hidden sm:rounded-xl pointer-events-none"
              ></cosmetic-background>
              <div
                class="relative z-10 flex h-full w-full min-w-0 items-center bg-surface/80 p-1 sm:rounded-xl"
              >
                <username-input
                  class="flex-1 min-w-0 h-10 sm:h-[50px] sm:compact:h-[38px]"
                ></username-input>
              </div>
            </div>
          </div>

          <!-- Right column: Streaming Now (desktop only), stretched to the left column's
               full height so the top strip has no dead space. -->
          <streaming-now
            class="hidden lg:flex lg:h-full lg:flex-col w-full min-w-0"
          ></streaming-now>
        </div>

        <div class="openpixel-operations-heading px-4 sm:px-0">
          <div>
            <span class="openpixel-operations-heading__eyebrow" data-i18n="openpixel_home.operations_eyebrow"></span>
            <h1 id="openpixel-theatre-title" data-i18n="openpixel_home.operations_title"></h1>
            <p data-i18n="openpixel_home.operations_hint"></p>
          </div>
          <span class="openpixel-operations-heading__index" aria-hidden="true">FIELD / 01</span>
        </div>

        <game-mode-selector></game-mode-selector>

        <!-- Desktop gets the compact footer button instead. -->
        <steam-wishlist
          campaign="home_mobile"
          class="block px-2 pb-4 lg:hidden"
        ></steam-wishlist>
      </div>
    `;
  }
}
