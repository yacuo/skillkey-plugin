/**
 * 插件样式：纯字符串，运行时注入 <style data-plugin-css>。
 * 颜色只用宿主 --dsw-* token，品牌色仅做点缀；不引入 CSS 构建链。
 */

export const STYLE_ID = 'dsh-plugin-skillkey/styles'

export const CSS = `
.sk-page {
  --sk-bg: var(--dsw-alias-bg-base, #ffffff);
  --sk-layer: var(--dsw-alias-bg-layer-2, #f7f8fa);
  --sk-hover: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.04));
  --sk-text: var(--dsw-alias-label-primary, #131417);
  --sk-sub: var(--dsw-alias-label-secondary, #6b7280);
  --sk-border: var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.09));
  --sk-accent: #3b5bff;
  --sk-accent-soft: rgba(59, 91, 255, 0.1);
  --sk-accent-line: rgba(59, 91, 255, 0.34);
  --sk-danger: var(--dsw-alias-state-error-primary, #b91c1c);
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--sk-bg);
  color: var(--sk-text);
  font: inherit;
  font-size: 14px;
  line-height: 1.45;
  padding-top: var(--dsh-frame-top-clearance, 0px);
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased;
}

body[data-ds-dark-theme] .sk-page {
  --sk-accent: #5c74ff;
  --sk-accent-soft: rgba(92, 116, 255, 0.16);
  --sk-accent-line: rgba(92, 116, 255, 0.42);
}

.sk-page *,
.sk-page *::before,
.sk-page *::after {
  box-sizing: border-box;
}

/* ── header ─────────────────────────────────────────────── */

.sk-header {
  flex: none;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px clamp(20px, 4vw, 40px) 12px;
  border-bottom: 1px solid var(--sk-border);
  background: color-mix(in srgb, var(--sk-bg) 86%, transparent);
  backdrop-filter: blur(14px);
}

.sk-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  border-radius: 8px;
}

.sk-brand:focus-visible {
  outline: 2px solid var(--sk-accent);
  outline-offset: 3px;
}

.sk-brand__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}

.sk-brand__title {
  font-size: 14.5px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.sk-brand__sub {
  font-size: 11.5px;
  color: var(--sk-sub);
  letter-spacing: 0.02em;
}

.sk-header__right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.sk-stats {
  font-size: 12px;
  color: var(--sk-sub);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.sk-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: 8px;
  background: var(--sk-accent);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: filter 140ms ease, transform 140ms ease;
}

.sk-cta:hover {
  filter: brightness(1.06);
}

.sk-cta:active {
  transform: translateY(1px);
}

.sk-cta:focus-visible {
  outline: 2px solid var(--sk-accent);
  outline-offset: 2px;
}

/* ── controls ───────────────────────────────────────────── */

.sk-controls {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px clamp(20px, 4vw, 40px) 12px;
}

.sk-controls__row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sk-search {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 10px 0 12px;
  border: 1px solid var(--sk-border);
  border-radius: 10px;
  background: transparent;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}

.sk-search:focus-within {
  border-color: var(--sk-accent-line);
  box-shadow: 0 0 0 3px var(--sk-accent-soft);
}

.sk-search__icon {
  flex: none;
  color: var(--sk-sub);
}

.sk-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
  padding: 0 8px;
}

.sk-search input::placeholder {
  color: var(--sk-sub);
}

.sk-search input::-webkit-search-cancel-button {
  -webkit-appearance: none;
}

.sk-sort {
  flex: none;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--sk-border);
  border-radius: 10px;
  background: transparent;
  color: var(--sk-sub);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.sk-sort:hover {
  background: var(--sk-hover);
}

.sk-sort:focus-visible {
  outline: 2px solid var(--sk-accent);
  outline-offset: 2px;
}

.sk-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.sk-cat {
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--sk-border);
  border-radius: 999px;
  background: transparent;
  color: var(--sk-sub);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
}

.sk-cat:hover:not(:disabled) {
  background: var(--sk-hover);
}

.sk-cat--active {
  background: var(--sk-accent-soft);
  border-color: var(--sk-accent-line);
  color: var(--sk-accent);
  font-weight: 600;
}

.sk-cat:disabled {
  opacity: 0.45;
  cursor: default;
}

.sk-cat:focus-visible {
  outline: 2px solid var(--sk-accent);
  outline-offset: 2px;
}

/* ── body / list ────────────────────────────────────────── */

.sk-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 4px clamp(20px, 4vw, 40px) 24px;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l2, transparent) transparent;
}

.sk-list__label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 12px 2px 8px;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--sk-sub);
}

.sk-list__count {
  font-variant-numeric: tabular-nums;
}

/* 与旧站目录同一套断点：2 → 3 → 4 → 5 列（<768 单列），最多 5 列 */
.sk-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

@media (min-width: 1440px) {
  .sk-list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (min-width: 1920px) {
  .sk-list { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media (min-width: 2560px) {
  .sk-list { grid-template-columns: repeat(5, minmax(0, 1fr)); }
}

@media (max-width: 767px) {
  .sk-list { grid-template-columns: minmax(0, 1fr); }
}

.sk-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 160px;
  padding: 14px;
  border: 1px solid var(--sk-border);
  border-radius: 12px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  appearance: none;
  transition: background 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}

.sk-card:hover {
  background: var(--sk-layer);
  border-color: var(--sk-accent-line);
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
}

.sk-card:focus-visible {
  outline: 2px solid var(--sk-accent);
  outline-offset: 2px;
}

.sk-card__top {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.sk-card__name {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.01em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sk-card__stars {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  color: var(--sk-sub);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.sk-card__stars svg {
  color: #d99a06;
}

body[data-ds-dark-theme] .sk-card__stars svg {
  color: #fbbf24;
}

.sk-avatar {
  display: block;
  flex: none;
  border-radius: 10px;
  object-fit: cover;
  background: var(--sk-layer);
}

.sk-card__byline {
  display: flex;
  align-items: baseline;
  gap: 5px;
  min-width: 0;
  font-size: 11px;
  color: var(--sk-sub);
}

.sk-card__author {
  flex: none;
  max-width: 52%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sk-card__dot {
  flex: none;
  opacity: 0.6;
}

.sk-card__id {
  flex: 1;
  min-width: 0;
  font-size: 10.5px;
  color: var(--sk-sub);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sk-card__desc {
  font-size: 12px;
  line-height: 1.5;
  color: var(--sk-sub);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sk-card__foot {
  margin-top: auto;
  padding-top: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  color: var(--sk-sub);
}

.sk-card__count {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}



/* ── repo detail ────────────────────────────────────────── */

.sk-detail {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 4px 0 8px;
}

.sk-back {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 8px;
  margin-left: -8px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--sk-sub);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.sk-back:hover {
  color: var(--sk-text);
  background: var(--sk-hover);
}

.sk-back:focus-visible {
  outline: 2px solid var(--sk-accent);
  outline-offset: 2px;
}

.sk-detail__head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sk-detail__titles {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sk-detail__name {
  margin: 0;
  font-size: 19px;
  font-weight: 650;
  letter-spacing: -0.02em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sk-detail__byline {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  font-size: 12px;
  color: var(--sk-sub);
}

.sk-detail__author {
  flex: none;
  max-width: 50%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sk-detail__dot {
  flex: none;
  opacity: 0.6;
}

.sk-detail__id {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--sk-sub);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.sk-detail__cta {
  margin-left: auto;
}

.sk-detail__desc {
  margin: 0;
  max-width: 78ch;
  font-size: 13px;
  line-height: 1.65;
}

.sk-detail__meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 11.5px;
  color: var(--sk-sub);
}

.sk-detail__tag {
  height: 20px;
  line-height: 18px;
  padding: 0 8px;
  border: 1px solid var(--sk-border);
  border-radius: 999px;
}

.sk-detail__section {
  margin-top: 2px;
}

.sk-detail__section .sk-list__label {
  margin-top: 0;
}

.sk-skill-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid var(--sk-border);
  border-radius: 12px;
  overflow: hidden;
}

.sk-skill-list li + li {
  border-top: 1px solid var(--sk-border);
}

.sk-skill {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 14px;
  color: inherit;
  font-size: 12.5px;
  text-decoration: none;
}

.sk-skill:hover {
  background: var(--sk-hover);
}

.sk-skill:focus-visible {
  outline: 2px solid var(--sk-accent);
  outline-offset: -2px;
}

.sk-skill__index {
  flex: none;
  width: 32px;
  color: var(--sk-sub);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
}

.sk-skill__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.sk-skill__arrow {
  flex: none;
  color: var(--sk-sub);
  opacity: 0.45;
  transition: opacity 140ms ease, color 140ms ease;
}

.sk-skill:hover .sk-skill__arrow {
  opacity: 1;
  color: var(--sk-accent);
}

/* ── pagination ─────────────────────────────────────────── */

.sk-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.sk-pagination__summary {
  font-size: 11.5px;
  color: var(--sk-sub);
  font-variant-numeric: tabular-nums;
}

.sk-pagination__pages {
  display: flex;
  align-items: center;
  gap: 4px;
}

.sk-pagination__gap {
  min-width: 20px;
  text-align: center;
  color: var(--sk-sub);
  font-size: 11.5px;
}

.sk-page__step,
.sk-page__num {
  min-width: 26px;
  height: 26px;
  padding: 0 7px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: none;
  color: var(--sk-sub);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sk-page__step:hover:not(:disabled),
.sk-page__num:hover {
  background: var(--sk-hover);
  color: var(--sk-text);
}

.sk-page__step:disabled {
  opacity: 0.35;
  cursor: default;
}

.sk-page__num--active {
  background: var(--sk-accent-soft);
  border-color: var(--sk-accent-line);
  color: var(--sk-accent);
  font-weight: 600;
}

.sk-page__step:focus-visible,
.sk-page__num:focus-visible {
  outline: 2px solid var(--sk-accent);
  outline-offset: 2px;
}

.sk-page__chevron {
  transform: rotate(-90deg);
}

.sk-page__chevron--left {
  transform: rotate(90deg);
}

/* ── monogram ───────────────────────────────────────────── */

.sk-mono {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  user-select: none;
}

.sk-mono--0 { background: rgba(59, 91, 255, 0.13); color: #3b5bff; }
.sk-mono--1 { background: rgba(124, 58, 237, 0.13); color: #7c3aed; }
.sk-mono--2 { background: rgba(13, 148, 136, 0.13); color: #0d9488; }
.sk-mono--3 { background: rgba(217, 119, 6, 0.14); color: #b45309; }
.sk-mono--4 { background: rgba(225, 29, 72, 0.12); color: #e11d48; }
.sk-mono--5 { background: rgba(71, 85, 105, 0.14); color: #475569; }

body[data-ds-dark-theme] .sk-mono--0 { background: rgba(92, 116, 255, 0.2); color: #8fa2ff; }
body[data-ds-dark-theme] .sk-mono--1 { background: rgba(167, 139, 250, 0.2); color: #b794f6; }
body[data-ds-dark-theme] .sk-mono--2 { background: rgba(45, 212, 191, 0.18); color: #5eead4; }
body[data-ds-dark-theme] .sk-mono--3 { background: rgba(251, 191, 36, 0.18); color: #fbbf24; }
body[data-ds-dark-theme] .sk-mono--4 { background: rgba(251, 113, 133, 0.18); color: #fda4af; }
body[data-ds-dark-theme] .sk-mono--5 { background: rgba(148, 163, 184, 0.18); color: #cbd5e1; }

/* ── states ─────────────────────────────────────────────── */

.sk-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 12px 0;
  padding: 10px 12px;
  border: 1px solid rgba(185, 28, 28, 0.32);
  border-radius: 10px;
  background: rgba(185, 28, 28, 0.06);
  color: var(--sk-danger);
  font-size: 12.5px;
}

.sk-banner button {
  flex: none;
  height: 26px;
  padding: 0 10px;
  border: 1px solid currentColor;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
}

.sk-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 64px 16px;
  color: var(--sk-sub);
  text-align: center;
}

.sk-empty > svg {
  opacity: 0.32;
}

.sk-empty p {
  margin: 0;
  font-size: 13px;
}

.sk-empty__action {
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--sk-border);
  border-radius: 8px;
  background: transparent;
  color: var(--sk-text);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.sk-empty__action:hover {
  background: var(--sk-hover);
}

.sk-skeleton {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--sk-border);
  border-radius: 12px;
}

.sk-skeleton__mono {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--sk-border);
  opacity: 0.6;
}

.sk-skeleton__lines {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 3px;
}

.sk-skeleton__line {
  display: block;
  height: 10px;
  border-radius: 6px;
  background: linear-gradient(
    90deg,
    var(--sk-border) 25%,
    var(--sk-layer) 37%,
    var(--sk-border) 63%
  );
  background-size: 400% 100%;
  animation: sk-shimmer 1.4s ease infinite;
}

.sk-skeleton__line--title {
  width: 42%;
}

.sk-skeleton__line--chips {
  width: 72%;
}

@keyframes sk-shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}

/* ── footer ─────────────────────────────────────────────── */

.sk-footer {
  flex: none;
  padding: 16px 20px;
  border-top: 1px solid var(--sk-border);
  text-align: center;
}

.sk-footer a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--sk-sub);
  font-size: 12px;
  text-decoration: none;
}

.sk-footer a:hover {
  color: var(--sk-accent);
}

/* ── responsive / motion ────────────────────────────────── */

@media (max-width: 720px) {
  .sk-header {
    gap: 10px;
    padding: 12px 16px 10px;
  }

  .sk-stats {
    display: none;
  }

  .sk-controls {
    padding: 12px 16px 10px;
  }

  .sk-body {
    padding: 4px 16px 20px;
  }

  .sk-card {
    padding: 12px;
  }

  .sk-mono,
  .sk-skeleton__mono {
    width: 32px;
    height: 32px;
  }

  .sk-card .sk-avatar {
    width: 32px;
    height: 32px;
  }

  .sk-detail__head {
    flex-wrap: wrap;
  }

  .sk-detail__name {
    font-size: 17px;
  }

  .sk-detail__cta {
    margin-left: 0;
  }

  .sk-skill {
    padding: 9px 12px;
  }

  .sk-pagination {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sk-page *,
  .sk-page *::before,
  .sk-page *::after {
    animation: none !important;
    transition: none !important;
  }
}
`

export function injectStyles(): void {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ID) !== null) return

  const element = document.createElement('style')
  element.id = STYLE_ID
  element.dataset.pluginCss = STYLE_ID
  element.textContent = CSS
  document.head.appendChild(element)
}
