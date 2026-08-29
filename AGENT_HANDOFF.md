# AGENT HANDOFF — Portfolio Project (dheerajgajula.com)

> **Purpose:** Enable any next agent to immediately continue work without asking the user for infra/design context. Contains every minute detail of the pipeline, infrastructure, design system, verification, and history.

**Last updated:** 2026-08-29 22:10 UTC (Europe / session `portfolio_using_AI` — skill pill + hero rewrite)
**Live URL:** https://dheerajgajula.com (Cloudflare-proxied → GCP Nginx → Tailscale → Boulder Docker)
**Repo / workspace root:** `/home/dheeraj/Desktop/portfolio_using_AI`
**GitHub Repo:** `git@github.com:dheerajgajula02/portfolio-V3.git` (Private: https://github.com/dheerajgajula02/portfolio-V3)
**Live verified:** `boulder:200` + `live:200` + `skill: I can make it happen` pill + `network software engineer` (2-line h1) + arrow + CSS `ddd6fe` + responsive skill pills across all viewports

---

## 1. At-a-Glance Architecture

```
Developer (local @ /home/dheeraj/Desktop/portfolio_using_AI)
  │  next.js 14 standalone build → docker image portfolio-v3:latest (PORT 3010)
  │  docker save | gzip | ssh → Tailscale
  ▼
[boulder] Debian 12 server @ Tailscale 100.96.78.56  (user dheeraj / pass 2202, alt debianchinuc 100.90.188.77 same creds)
  │  docker run -d --name portfolio --restart unless-stopped -p 3010:3010 portfolio-v3:latest
  │  (old systemd portfolio.service on :3010 was removed/stopped)
  │
  │  Tailscale tunnel
  ▼
[GCP] VM instance-20260827-204955  — user dheeraj (100.118.37.46 Tailscale, public 34.134.143.63)
  │  nginx 1.26 @ /etc/nginx/sites-available/dheerajgajula.conf (symlinked to sites-enabled)
  │  server_name dheerajgajula.com; listen 80 → proxy_pass http://100.96.78.56:3010;
  │  TLS via certbot --nginx -d dheerajgajula.com (auto redirect to 443, Cloudflare handles edge cert too)
  │
  ▼
Cloudflare (104.21.1.160, 172.67.129.138)  — DNS A record dheerajgajula.com → 34.134.143.63 (proxied)
  ▼
User browser @ https://dheerajgajula.com
```

**Tailscale note:** GCP `100.118.37.46` requires Tailscale SSH **browser check** (tailscale.com admin consent) for `ssh -o StrictHostKeyChecking=accept-new dheeraj@100.118.37.46`. Boulder `100.96.78.56` does NOT — plain `sshpass -p '2202' ssh dheeraj@100.96.78.56` works without check.

---

## 2. Infrastructure Inventory (Exact)

### 2.1 Boulder Server (payload host)
- **Hostname:** `debian-12-server-boulder` (Tailscale name)
- **Tailscale IP:** `100.96.78.56` (primary), `100.90.188.77` alias `debianchinuc` (same credentials, same docker host — but we deploy to `100.96.78.56`)
- **OS:** Debian 12
- **User/Pass:** `dheeraj` / `2202`  (used everywhere via `sshpass -p '2202'`)
- **Docker:** has `portfolio` container `portfolio-v3:latest`, port `3010:3010`, restart `unless-stopped`
- **Systemd:** old `portfolio.service` on `3010` was stopped/disabled — **do not re-enable**; use docker `portfolio`
- **Verify boulder:** `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3010/` via ssh → `200`
- **Check container:** `docker ps --format 'table {{.Names}}\t{{.Ports}}\t{{.Status}}' | grep portfolio`

### 2.2 GCP VM (reverse proxy)
- **Instance name:** `instance-20260827-204955`
- **Tailscale IP:** `100.118.37.46`  **Public IP:** `34.134.143.63`
- **OS user:** `dheeraj` (no password, key/Tailscale auth)
- **Nginx config:** `/etc/nginx/sites-available/dheerajgajula.conf` → symlink `/etc/nginx/sites-enabled/dheerajgajula.conf`
  ```nginx
  server {
    listen 80;
    server_name dheerajgajula.com;
    location / {
      proxy_pass http://100.96.78.56:3010;
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
      proxy_set_header X-Forwarded-Proto $scheme;
    }
  }
  # + certbot auto-added 443 block with ssl_certificate
  ```
- **Service control:** `sudo nginx -t && sudo systemctl reload nginx`
- **TLS:** `certbot --nginx -d dheerajgajula.com` on GCP; Cloudflare is set to Flexible/Full (so both CF edge and origin certs exist — do not touch Cloudflare unless asked)
- **Verify nginx:** `nginx -T | grep -A5 dheerajgajula` via ssh, and `curl -sI http://127.0.0.1/` on GCP

### 2.3 DNS / Cloudflare / Domain
- **Domain:** `dheerajgajula.com` → **A → 34.134.143.63 (proxied)** → shows CF IPs `104.21.1.160`, `172.67.129.138` on dig
- **Registrar:** Cloudflare (implied)
- **Do NOT** change Cloudflare proxy unless user asks; if you do, set SSL to `Full (strict)` after certbot

---

## 3. Codebase Layout (Absolute Paths)

```
/home/dheeraj/Desktop/portfolio_using_AI/
├── Dockerfile                          # root! NOT in portfolio/. Build context is ROOT, -f Dockerfile .
│   # Multi-stage: builder (node:20-alpine, COPY portfolio/, npm ci, npm run build)
│   # runner (node:20-alpine, COPY --from=builder standalone, static, public, EXPOSE 3010, CMD ["node","server.js"])
├── .dockerignore
├── cv.md                               # source of truth for resume content (not auto-synced to page.js — manual)
├── resume.pdf                          # (not used) legacy; served file is portfolio/public/...
├── portfolio/                          # Next.js 14 app (standalone)
│   ├── app/
│   │   ├── page.js          (522 lines)  # SINGLE SOURCE for all visible content — edit here for any change
│   │   ├── layout.js                     # fonts + metadata (title/description/og tags, font Inter + JetBrains Mono)
│   │   ├── globals.css      (123 lines)  # all custom CSS + Tailwind layers + neon-coursework
│   │   └── icon.svg
│   ├── public/
│   │   └── dheeraj_gajula_resume.pdf     # served at /dheeraj_gajula_resume.pdf via Next static
│   ├── package.json                      # next 14.2.5, react 18.3.1, tailwind 3.4.4, autoprefixer 10.4.19
│   ├── package-lock.json
│   ├── tailwind.config.js                # colors: bg:#090A0B, panel:#0F1314, panel2:#0C0F10, line:#1B2123, line2:#242C2E, ink:#E6E8EA, muted:#9AA0A6, dim:#6E767B, acc:#A78BFA (violet)
│   ├── next.config.js                    # output: 'standalone'
│   └── postcss.config.js
└── AGENT_HANDOFF.md                     # this file
```

**Critical pitfall:** `docker build` MUST be run from **root** with `-f Dockerfile .`  — not from `portfolio/`. Error `open Dockerfile: no such file` means you cd'd wrong.

---

## 4. Design System (Current, Locked)

### 4.1 Colors (Tailwind)
- `bg: #090A0B` (page)
- `panel: #0F1314` (cards), `panel2: #0C0F10` (terminal header), `line: #1B2123` (borders), `line2: #242C2E` (hover)
- `ink: #E6E8EA` (primary text), `muted: #9AA0A6` (body), `dim: #6E767B` (mono secondary)
- `acc: #A78BFA` (violet — ONLY accent; never use yellow/green neon; user explicitly rejected yellow `#E8FF52`)
- Selection `rgba(167,139,250,0.22)`, body radial glows `rgba(167,139,250,0.07)` + `rgba(139,92,246,0.04)`

### 4.2 Typography
- Sans `Inter 400/500/600`, Mono `JetBrains Mono 400/500` (loaded via Google Fonts in layout.js)
- Nav/terminal/labels: `font-mono text-[11px] tracking-wide text-dim`
- Hero `text-acc` for `network engineer.`, `SOFTWARE AND NETWORK SYSTEMS` in `tracking-[0.18em] text-acc/90`
- All section labels: `SectionLabel` with `n` mono + `title` uppercase `tracking-widest` + `path` like `~/experience`

### 4.3 Layout / Spacing / Components
- Max width `1080px` (`mx-auto max-w-[1080px] px-6`), header sticky `bg-bg/75 backdrop-blur`
- Hero: `lg:grid-cols-[1fr_440px]` + `lg:sticky lg:top-24` terminal
- **Current section order (LOCKED as of this handoff):**
  1. `Hero` (no id)
  2. `Highlights` (3 `gcard` gradient cards)
  3. `Experience` `01` `id="experience"` — 3 entries (Meta, Versa I, Versa Intern)
  4. `Education` `02` `id="education"` — 2 cards (CU Boulder + DSCE). CU Boulder has subtle violet highlighter (see §4.4)
  5. `Projects` `03` `id="projects"` — 6 cards `sm:grid-cols-2` (`lift` hover)
  6. `OtherExperience` `04` `id="other"` — 5 entries
  7. `Stack` `05` `id="stack"` — 5 dl groups
- Header nav mirrors this: `01 experience → #experience, 02 education, 03 projects, 04 other, 05 stack`
- Every section has `rise` class (scroll reveal `animation-timeline: view()`), cards have `lift` (translateY + shadow on hover)

### 4.4 Subtle Violet Highlighter (CU Boulder Coursework)
- **Location:** `portfolio/app/page.js:437-452` inside `Education()` first card, second `p` replaced by `div.neon-coursework`
- **CSS:** `portfolio/app/globals.css:51-107`
  - `.neon-coursework`: `bg rgba(167,139,250,0.055)`, `border rgba(167,139,250,0.14)`, `shadow 0 0 14px 0.07`, `padding 10px 10px 10px 14px`, `margin -2px -10px -2px -12px`, `border-radius 12px`, left bar `::before` `2px` `rgba(167,139,250,0.9)` `box-shadow 0 0 6px 0.35`, `top/bottom 10px, left 6px`
  - `.neon-pill`: `10.5px` mono, `padding 3px 8.5px`, `rounded-full`, `bg rgba(167,139,250,0.10)`, `border rgba(167,139,250,0.22)`, `color #DDD6FE`, `shadow 0 1px 8px rgba(0,0,0,0.22)` (NOT neon glow)
  - `.neon-label` / `.neon-label-dot`: still defined but **REMOVED from DOM** per user (was `FEATURED COURSEWORK` label) — keep CSS for reuse but do NOT render the span.
- **Coursework list (8 pills):** `Enterprise Networks, Network Systems, Machine Learning, Network Management & Automation, IP Routing Protocols & Policies, Software Defined Networking (SDN), Advanced Network Automation, Data Center Networks`
- **Why violet:** User rejected bright yellow `#E8FF52` (`rgba(232,255,71,…)`) as too bright, demanded subtle on-theme violet — agent switched to `A78BFA` low opacity.
- **Why no label:** User: "you dont have to put like featured courses there just keep the highligher okay ?" — so label span `neon-label` was deleted (commit `703ae8e`); keep only pills + left bar.

### 4.5 Terminal (Top-right hero)
- **Current content (final):**
  - `name: Dheeraj Gajula`
  - `current: MS in Computer Science (Network Engineering) @ CU Boulder — 2025–27`  (was `MS Network Eng @ CU Boulder — 2025–27`; user asked to expand)
  - `prev: Prod. Engineer Intern (Network) @ Meta — 2026` + `SWE @ Versa Networks — 2024–25`
  - `focus: network automation · dist. systems · MCP agents`
  - `loc: based in united states` (was `boulder, co — 40.0150° N, 105.2705° W`; user asked to remove coordinates/boulder, generic)
- **Implementation:** `Terminal()` grid `grid-cols-[70px_1fr]` — note `MS in Computer Science...` is ~48 chars, wraps to 2 lines on `440px` terminal width. This is expected and intentional; second line aligns under value column. Do NOT attempt to force single line unless you widen terminal.

### 4.6 Skill Pill + Wavy Underline (NEW — above hero)
- **Location:** `portfolio/app/page.js:210-260` inside `Hero()` left column, `mb-5 flex` wrapper. Absolutely **not** in `Stack` section.
- **DOM:** `div -rotate-[1.1deg] inline-flex items-center gap-2 rounded-full border border-acc/20 bg-acc/[0.07] px-3.5 py-1.5 shadow-[...]`
  - `span h-1.5 w-1.5 bg-acc shadow-[0_0_6px_rgba(167,139,250,0.55)]` (dot)
  - `span font-mono text-[11px] text-dim` → `skill:` with `:` in `text-acc`
  - `span relative font-mono text-[11.5px] text-ink` → `I can make it happen` + wavy underline `svg absolute -bottom-[5px] left-0 h-[6px] w-full text-acc/60 viewBox 0 0 120 6` path `M1 3.5 Q30 0.5,60 3.2 T119 2.8` `stroke 1.1` `round`
- **Why pill:** User wanted funky/robotic headline `skill: I can make it happen` away from header, above `SOFTWARE AND NETWORK SYSTEMS`, not in skills file. Chose subtle violet on dark, mono, rotated -1.1deg, rounded-full, low opacity to match `neon-coursework`.

### 4.7 Hero Headline (Updated)
- **Location:** `portfolio/app/page.js:262-270` `h1 mt-5`
- **Current (2026-08-29):**
  ```jsx
  <h1 className="mt-5 text-[34px] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[36px] lg:text-[36px]">
    Hey, I&rsquo;m Dheeraj<br /><span className="text-dim">— a </span><span className="text-acc">network software engineer</span>.
  </h1>
  ```
  - Was `Hey, I'm Dheeraj — a <span class="text-acc">network engineer</span>.` on one logical line (max-w-[16ch], `sm:text-[44px]`). User: `change from network engineer to network software engineer and like you see it right just keep hey, I'm Dheeraj in the first line and remaining in the second line`
  - So split with `<br />`, dash in `text-dim`, `network software engineer` in `text-acc` violet, font reduced `36px` (was `44px`) to fit `— a network software engineer.` on single second line within `544px` left col (at 44px it wrapped to 3 lines: `— a network software` + `engineer.`). At `36px` fits two lines total. Do not increase back to 44 without widening grid.

### 4.8 Funky Arrow — Skill Pill → Heading (NEW — hand-drawn)
- **Location:** `portfolio/app/page.js:235-260` inside pill `relative` as absolute child. `hidden sm:block` (hidden on mobile to avoid clip).
- **Final SVG (live 2026-08-29):**
  ```jsx
  <svg width="80" height="100" viewBox="0 0 80 100" fill="none" className="pointer-events-none absolute left-[calc(100%-6px)] top-[6px] hidden text-acc sm:block" aria-hidden>
    <path d="M 2 12 C 28 2, 68 36, 36 85" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
    <path d="M 44.5 79.5 L 36 85 L 37.5 75" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
  </svg>
  ```
  - Starts at vertical center of pill right cap (`M 2 12`), sweeps outward and arches gracefully over into the open gap (`C 28 2, 68 36`), curves down and points directly at the dot of `j` in `Dheeraj` (`(36, 85)`). Arrowhead barbs `(44.5, 79.5)` and `(37.5, 75)` form a sharp, symmetric open V aligned tangent to the curve, with zero overlap over `SOFTWARE AND NETWORK SYSTEMS`. `stroke 1.3` `acc` violet, `opacity .95`, `round` caps.
- **History:** Arrow evolved: inside-pill small S-curve → large diagonal → wide loop with misaligned tip/origin → final natural arch anchored at `left-[calc(100%-6px)]` pointing directly at `j`.
### 4.9 Tilted Margin Skill Pills (NEW — fully responsive)
All margin badges share the exact same visual pattern as the hero skill pill (`• skill: <the line>` with purple dot, `skill:`, text-ink label, wavy underline, rounded-full border, and shadow):
1. **`skill: I do hard things`:**
   - Location: `portfolio/app/page.js` inside `Education()` top (`pointer-events-none mb-6 flex justify-start xl:absolute xl:-left-32 xl:top-0 xl:mb-0 2xl:-left-40`), sitting right at the transition between Experience ending and Education starting.
   - Styling: `-rotate-[4deg] xl:-rotate-[24deg] inline-flex items-center gap-2 rounded-full border border-acc/20 bg-acc/[0.07] px-3.5 py-1.5 shadow-[0_0_0_1px_rgba(167,139,250,0.04)_inset,0_2px_16px_rgba(0,0,0,0.25)] backdrop-blur-[2px]`.
2. **`skill: I learn`:**
   - Location: `portfolio/app/page.js` inside `Projects()` (`pointer-events-none mb-6 flex justify-end xl:absolute xl:-right-28 xl:top-44 xl:mb-0 2xl:-right-36`).
   - Styling: `-rotate-[3deg] xl:-rotate-[22deg]` with identical skill pill format and wavy underline.
3. **`skill: I'm curious`:**
   - Location: `portfolio/app/page.js` inside `OtherExperience()` (`pointer-events-none mb-6 flex justify-start xl:absolute xl:-left-32 xl:bottom-20 xl:mb-0 2xl:-left-40`).
   - Styling: `-rotate-[4deg] xl:-rotate-[25deg]` with identical skill pill format and wavy underline.
- **Responsive behavior:**
  - **Desktop ($\ge 1280\text{px}$ / `xl`):** Floats outside in the negative margin gutters with dynamic tilt angles ($-22^\circ$ to $-25^\circ$).
  - **iPad / Tablet & Mobile ($< 1280\text{px}$):** Transitions smoothly into the section layout flow with gentle $-3^\circ$ to $-4^\circ$ tilts so they are visible and cleanly aligned on all devices without horizontal scrolling or overflowing.

---

## 5. Data Sources & Content Truth

### 5.1 EXPERIENCE (3)
```js
Meta — Production Engineer Intern — Network — May 2026–Aug 2026 — Menlo Park, CA · Internship — 2 bullets (MCP RCA ~50%, 20+ agents platform)
Versa Networks — Software Engineer I — Jun 2024–Aug 2025 — Bangalore, IN — 2 bullets (30k req/s, -9% FP -15% FN RL)
Versa Networks — Software Engineer Intern — Feb 2024–Jun 2024 — Bangalore, IN — 1 bullet (7 days → <1 hour)
```

### 5.2 OTHER_EXPERIENCE (5)
```
AppSynergies (Minglewise) — ML Research Intern — Jan 2024–Mar 2024 — Remote
IIT Bhilai — Research Intern — Project Niramaya — Apr 2023–Jan 2024 — Remote
AutoSky Aerospace, IISc — Project Intern — Nov 2023–Dec 2023 — Bangalore, IN
Brane Enterprises — Software Development Intern — Jul 2022–Aug 2022 — Remote
Amazon — Summer School — ML Apprentice — Jun 2022–Dec 2022 — Remote
```

### 5.3 PROJECTS (6)
```
[01] Network Automation Lab — Jan 2026–Present — Python · Netmiko · NAPALM · Ansible · NETCONF · Jenkins
[02] Enterprise Network Labs — Sep 2025–Present — VLAN · STP/RSTP · HSRP · OSPF · MPLS / RSVP-TE · IPsec · IPv6
[03] Network Applications — Sep 2025–Present — C / C++ · POSIX · Sockets · PostgreSQL / SQLite
[04] Schizo AI — Sep 2023–Jan 2024 — ResNet · GradCAM · EEG · FastAPI
[05] Green Guru — Oct 2022–May 2023 — Random Forest · NLP · ResNet · CV
[06] Tenali — SIH 2022 Winner (DRDO, PS NR-1174) — May 2022–Aug 2022 — NLP · TF-IDF · Hugging Face · LLM
```

### 5.4 EDUCATION
- **CU Boulder:** `M.S. Computer Science — Network Engineering · GPA 3.8 / 4.0 — Aug 2025–May 2027` → coursework pills (see §4.4). **Note:** CV.md lists coursework as `Enterprise Networks, Network Systems, Machine Learning, Network Management & Automation, IP Routing Protocols & Policies, Software Defined Networking (SDN), Advanced Network Automation, Advanced Database Systems` — but live page uses `Data Center Networks` as 8th instead of `Advanced Database Systems` per user instruction. Keep this discrepancy intentional.
- **DSCE:** `B.E. Computer Science & Engineering · 8.78 / 10.0 · Bangalore, IN — Nov 2020–May 2024` — plain `text-dim` list, NOT highlighted.

### 5.5 Links & Contact
- `mailto:dheeraj.cuboulder@gmail.com` (primary) — styled in `text-acc` violet below hero buttons.
- `github.com/dheerajgajula02` — `linkedin.com/in/dheerajgajula/` — resume `/dheeraj_gajula_resume.pdf`
- **Footer:** `© 2026 Dheeraj Gajula · boulder, co` on left, `dheerajgajula.com` on right (cleaned up per user request).
- **No phone shown on site** (removed `+1 303-520-8554` / `+91 6281405953` per user)

---

## 6. Deployment Pipeline & Jenkins Automation

### 6.0 Jenkins Automated CI/CD (Primary)
- **Job Location:** `personal_pipelines/job/portfolio-v3-deploy`
- **Dashboard URL:** `https://jenkins.dheerajgajula.com/job/personal_pipelines/job/portfolio-v3-deploy/`
- **Trigger Mechanisms:**
  - **GitHub Push Webhook:** `https://jenkins.dheerajgajula.com/github-webhook/`
  - **SCM Polling (Automated Fallback):** `H/2 * * * *` (polls every 2 minutes)
- **Tracked Branches:** `*/main`, `*/master` on `git@github.com:dheerajgajula02/portfolio-V3.git`
- **Credentials:** `github-ssh-key` (SSH private key registered in Jenkins system credentials store)
- **Pipeline Workflow:**
  1. Checks out repository via `github-ssh-key`.
  2. Builds Docker image `portfolio-v3:latest` directly on Boulder using multi-stage `Dockerfile`.
  3. Replaces running container `portfolio` on port `3010:3010` (`--restart unless-stopped`).
  4. Runs health check `curl http://127.0.0.1:3010/` expecting HTTP 200.
- **Manual Trigger via API:**
  ```bash
  sshpass -p '2202' ssh dheeraj@100.96.78.56 'curl -s -X POST -u admin:11eb85a2ffea23750db3ed630843dd29cb http://localhost:8080/job/personal_pipelines/job/portfolio-v3-deploy/build'
  ```

### 6.1 Local Development (no docker)
```bash
cd /home/dheeraj/Desktop/portfolio_using_AI/portfolio
npm ci              # if package-lock changed
npm run dev         # http://localhost:3010  (HOST ::, port 3010) — NOT used for prod build, only quick preview
# but prod preview uses docker (next section) to match standalone output
```

### 6.2 Prod Build → Docker Image (MUST run from ROOT)
```bash
cd /home/dheeraj/Desktop/portfolio_using_AI
# If you edited portfolio/app/page.js or globals.css, no need for npm ci — just:
docker build -t portfolio-v3:latest -f Dockerfile .   # ~6s, builder -> runner, outputs 795ac50 / 6362c09 etc
# Tail log:
# #15 exporting manifest ... done + unpacking ... done
# If error "open Dockerfile: no such file", you are in portfolio/ — cd to root
```

**Current latest image:** `portfolio-v3:latest` `sha256:db8204efa42557fefd00764f7729246397c18af04a8822c13cb62659d8a7f708` (plus `d832f1ae`, `1a257bd4` intermediates) — hero skill pill + wide arrow + network software engineer. Last deploy 2026-08-29 22:05 UTC `M60 10` arrow tip aligned. Previous hashes: `6362c09` (projects+terminal), `703ae8e`, `795ac50`, `221bbaf`, `0c22609`, `80fcbf9` — all same tag overwritten.
**Live verify strings (now):** `skill: I can make it happen` + `network software engineer` + `M60 10 C 90 0` arrow + `based in united states` + `MS in Computer Science`

### 6.3 Local Docker Preview (before deploying)
```bash
docker rm -f pf-preview >/dev/null 2>&1
docker run -d --name pf-preview -p 3012:3010 portfolio-v3:latest
sleep 3
curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3012/   # expect 200
# check content:
curl -s http://127.0.0.1:3012/ | grep -q "based in united states" && echo "loc ok"
curl -s http://127.0.0.1:3012/ | grep -q "MS in Computer Science" && echo "current ok"
# check order:
curl -s http://127.0.0.1:3012/ | python3 -c "import sys; t=sys.stdin.read(); ids=['id=\"experience\"','id=\"education\"','id=\"projects\"','id=\"other\"','id=\"stack\"']; print([t.index(i) for i in ids]); print('OK' if [t.index(i) for i in ids]==sorted([t.index(i) for i in ids]) else 'WRONG')"
# if wrong, you swapped wrong section — fix page.js
```

**Why port 3012?** To avoid colliding with any host service on 3010; pf-preview is disposable.

### 6.4 Screenshot Verification (MANDATORY before deploy — user expects it)

**We use Google Chrome headless at /opt/google/chrome/chrome (exists on this machine). Do NOT use npx serve or other preview.**

```bash
# Desktop 1440px wide, full-page 3400px tall:
/opt/google/chrome/chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1440,1200 --screenshot=/tmp/opencode/hero.png "http://127.0.0.1:3012/" 2>/dev/null
/opt/google/chrome/chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1440,3400 --screenshot=/tmp/opencode/full.png "http://127.0.0.1:3012/" 2>/dev/null
# Crop to mid (education/projects) for quick review:
python3 -c "
from PIL import Image
im=Image.open('/tmp/opencode/full.png')
w,h=im.size
top=int(h*0.33); bottom=int(h*0.70)
Image.open('/tmp/opencode/full.png').crop((0,top,w,bottom)).save('/tmp/opencode/mid.png')
print(w,h, 'mid saved')
"
# Mobile tall:
 /opt/google/chrome/chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=390,6000 --screenshot=/tmp/opencode/mobile.png "http://127.0.0.1:3012/" 2>/dev/null
# Then view images via Read tool (e.g. Read /tmp/opencode/mid.png). Do NOT ship if pills wrap incorrectly or violet too bright.
```

**History of screenshots:** `/tmp/opencode/*.png` — we used `neon-hero.png`, `neon-education.png`, `violet-edu-zoom.png`, `final-hero.png`, `final-mid.png`, etc. Always inspect `final-mid.png` for Education/Projects order and `final-hero.png` for terminal.

**Expected visuals after this handoff (2026-08-29 22:10):**
- Top of hero left: pill `-rotate-1.1deg` `skill: I can make it happen` with wavy underline + violet arrow `128×108` at `-right-68` looping outward ~58px into gap, tip at `j` in `Dheeraj` (wide open, not overlapping `SOFTWARE...`), hidden on mobile
- Hero headline two lines: `Hey, I'm Dheeraj` (line1) + `— a network software engineer.` (line2, `text-acc` violet, `36px` `sm`/`lg` to fit, dash in `text-dim`)
- `SOFTWARE AND NETWORK SYSTEMS` `text-acc/90` `tracking-[0.18em]` below pill
- Hero terminal right shows `MS in Computer Science (Network Engineering) @ CU Boulder — 2025–27` (2 lines) + `based in united states`
- Header shows `01 experience 02 education 03 projects 04 other 05 stack` (projects before other)
- Education left card shows violet pill highlighter with left bar, NO yellow, NO `FEATURED COURSEWORK` text, 8 pills flex-wrapped
- Education right card (DSCE) stays plain dim — not highlighted

### 6.5 Deploy to Boulder (Tailscale)
```bash
# Save + transfer via Tailscale (sshpass is installed, password 2202):
docker save portfolio-v3:latest | gzip | sshpass -p '2202' ssh -o StrictHostKeyChecking=accept-new dheeraj@100.96.78.56 'gunzip | docker load' 2>&1 | tail -1
# Expected: "Loaded image: portfolio-v3:latest"

# Replace container (ALWAYS rm -f first, else port conflict):
sshpass -p '2202' ssh dheeraj@100.96.78.56 'docker rm -f portfolio 2>/dev/null; docker run -d --name portfolio --restart unless-stopped -p 3010:3010 portfolio-v3:latest >/dev/null && sleep 3 && echo "boulder: $(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3010/)" && curl -s http://127.0.0.1:3010/ | grep -q "based in united states" && echo "loc ok"'

# Verify boulder directly:
sshpass -p '2202' ssh dheeraj@100.96.78.56 'curl -s http://127.0.0.1:3010/ | grep -o "id=\"[^\"]*\""; docker ps | grep portfolio'
```

**Do NOT use `scp` + `docker load` via file unless gzip pipe fails — pipe is faster (no disk). The Dockerfile comment shows `scp` alternative but we use pipe.**

### 6.6 Verify via GCP / Live (nginx → boulder)
```bash
# Live is cached by Cloudflare ~2-5s after boulder deploy — wait 3s:
sleep 3
curl -s -H "Cache-Control: no-cache" https://dheerajgajula.com | grep -q "based in united states" && echo "live loc ok" || echo "live pending"
curl -s -o /dev/null -w "live: %{http_code}\n" https://dheerajgajula.com   # must be 200

# Deep order check on live (critical!):
curl -s https://dheerajgajula.com | python3 -c "import sys; t=sys.stdin.read(); ids=['id=\"experience\"','id=\"education\"','id=\"projects\"','id=\"other\"','id=\"stack\"']; idxs=[t.index(i) for i in ids]; print(idxs); print('live order OK' if idxs==sorted(idxs) else 'WRONG')"

# CSS check (violet not yellow):
curl -s https://dheerajgajula.com/_next/static/css/*.css 2>/dev/null | head -1 # hash is 235e97c7570a42b2.css (stable — does NOT change per build currently!)
curl -s https://dheerajgajula.com/_next/static/css/235e97c7570a42b2.css | grep -o "neon-pill[^}]*}" | cut -c1-200
# Expect: background:rgba(167,139,250,.1);border:1px solid rgba(167,139,250,.22);color:#ddd6fe
# If you see E8FF or 232,255,71 → you shipped old yellow image — rebuild!

# Take live screenshot to prove:
 /opt/google/chrome/chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1440,3400 --screenshot=/tmp/opencode/live.png "https://dheerajgajula.com" 2>/dev/null
```

**Nginx troubleshooting on GCP (if live 502/Bad Gateway):**
```bash
# ssh to GCP (needs Tailscale check — do in browser first if prompted):
ssh -o StrictHostKeyChecking=accept-new dheeraj@100.118.37.46 'sudo nginx -t && sudo systemctl status nginx --no-pager | head -20'
ssh -o StrictHostKeyChecking=accept-new dheeraj@100.118.37.46 'sudo systemctl reload nginx; echo reloaded'
# Check boulder reachability from GCP:
ssh -o StrictHostKeyChecking=accept-new dheeraj@100.118.37.46 'curl -s -o /dev/null -w "%{http_code}" http://100.96.78.56:3010/ && echo " GCP->boulder OK"'
# If Tailscale down: sudo tailscale status on both sides
```

### 6.7 Clean up
```bash
docker rm -f pf-preview >/dev/null 2>&1
rm /tmp/opencode/*.png 2>/dev/null  # optional
```

---

## 7. How to Handle ANY User Change Request (Workflow)

**Generic pipeline — copy this for every task:**

1. **Read before edit:** `Read portfolio/app/page.js` and `Read portfolio/app/globals.css` (and `tailwind.config.js` if colors). Never guess file content.
2. **Edit with precision:** Use `Edit` tool with smallest `oldString` that uniquely identifies the block. Preserve indentation, keep surrounding lines intact. For multi-line edits, ensure you capture full leading whitespace (page.js uses 2-space indent).
3. **Build:** `docker build -t portfolio-v3:latest -f Dockerfile .` from **root** `/home/dheeraj/Desktop/portfolio_using_AI` (not `portfolio/`). Verify `DONE` + hash.
4. **Preview:** `docker run -d --name pf-preview -p 3012:3010 portfolio-v3:latest` + `sleep 3` + `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3012/` must be `200`. If `oldString not found` or build error, fix before proceeding.
5. **Screenshot-verify:** Chrome headless at `1440,3400` + `1440,1200` + `390,6000`. Read images, confirm no layout break, colors match theme, order correct, text not truncated.
6. **Deploy:** `docker save | gzip | ssh` to `100.96.78.56`, `docker rm -f portfolio; docker run ...`, verify `boulder:200` + content grep.
7. **Live-verify:** `curl -H "Cache-Control: no-cache" https://dheerajgajula.com` + python order check + CSS grep + live screenshot.
8. **Reply concise:** List exact `file:line` changes, `boulder:200`/`live:200`, what you verified.

**If user asks for design choice with "choose wisely":** Default to **subtle violet on dark** (`A78BFA` low opacity) + existing dark palette. Never pick bright yellow/green highlighter again. Keep minimal, sophisticated, infra/network aesthetic, mono fonts, rounded pills with left bar accent (not full neon glow). If unsure between two subtle options, pick the lower-glow one.

---

## 8. Cookbook: Common Edits

### Add/Remove Coursework pill
- Edit `portfolio/app/page.js:438-446` array (inside `Education()`). Example to add `Network Security`:
  ```js
  {['Enterprise Networks', 'Network Systems', ..., 'Data Center Networks', 'Network Security'].map((c) => (
    <span key={c} className="neon-pill">{c}</span>
  ))}
  ```
- Keep pills count even-ish for grid balance (8 is ideal 2-3 per row on desktop, 1-2 on mobile). Do NOT add label.

### Change accent or highlighter intensity
- Edit `portfolio/app/globals.css:51-89` only. For more subtle: reduce `background: 0.055 -> 0.03`, `border 0.14 -> 0.08`; for slightly stronger: `0.08` + `0.18`. Never go above `0.15` background — user rejected bright.
- After editing globals.css, you **must** rebuild (`-f Dockerfile .`) — Next.js rebuilds Tailwind + standalone.

### Reorder sections (e.g., move Stack before Projects)
- Edit `portfolio/app/page.js:504-518` `Page()` return: reorder `<Experience /> <Education /> <Projects /> <OtherExperience /> <Stack />` in desired visual order.
- Also update `Header()` nav order `116-149` and the `n="0X"` numbers inside each section's `SectionLabel` (e.g., `OtherExperience()` n="04", `Projects()` n="03").
- Verify with python index check (Experience < Education < ...).

### Update Experience bullets
- Edit `EXPERIENCE` or `OTHER_EXPERIENCE` arrays top of page.js (lines 1-69). Keep role/org/period/loc format consistent. Keep bullets as strings ~25-35 words, mention metrics (30k req/s, ~50%, etc.), keep -9% FP style with en-dash.
- If adding new top experience, keep `01` as most recent (Meta 2026), increment others.

### Update Terminal
- Edit `Terminal()` `177-183`. Keep `grid-cols-[70px_1fr]` two-col. Keep lower-case styles (`text-dim` for label, `text-ink`/`text-muted` for value). If text gets long (>35 chars), it WILL wrap — that's okay but consider abbreviation.

### Update Hero headline or subtext
- Edit `Hero()` `210-275`. Headline is now two-line `Hey, I'm Dheeraj<br><span class="text-dim">— a </span><span class="text-acc">network software engineer</span>.` at `sm:text-[36px] lg:text-[36px]` (was `network engineer` at `44px` on one line; reduced to fit second line in `544px` left col). Tag is `SOFTWARE AND NETWORK SYSTEMS` (was `NETWORK SYSTEMS · BOULDER, CO`). Keep generic.
- **Skill pill:** `Hero()` `210-260` pill ` -rotate-[1.1deg] border-acc/20 bg-acc/[0.07]` + wavy underline `M1 3.5 Q...` + arrow `128×108 -right-[68px] M60 10 ... 62 92`. See §4.6-4.8. To remove arrow: delete the `svg width="128"` block only (keep wavy underline). To change text: edit `I can make it happen` string, keep mono `11.5px`.

### Change colors
- `tailwind.config.js` is source for `bg/panel/line/ink/muted/dim/acc`. If user asks for new accent, change `acc` and also update `globals.css` highlighter to match (same rgba). Rebuild.

### Add new page or route
- Currently single page `app/page.js` only. Do NOT create `app/*.js` routes without asking — keep single page portfolio. If you must, add under `portfolio/app/`.

---

## 9. Troubleshooting & Pitfalls

| Symptom | Cause | Fix |
|---------|-------|-----|
| `ERROR: open Dockerfile: no such file` | `docker build` from `portfolio/` not root | `workdir: /home/dheeraj/Desktop/portfolio_using_AI` + `-f Dockerfile .` |
| `curl http://127.0.0.1:3010/ -> 000` on boulder | Container not running / port taken by old systemd | `ssh boulder 'docker ps -a; sudo systemctl status portfolio.service; docker rm -f portfolio; docker run ...'` |
| `live: 502 Bad Gateway` | GCP nginx can't reach boulder (Tailscale down or boulder container down) | `ssh boulder 'curl -I http://127.0.0.1:3010/'` + `ssh GCP 'tailscale status; curl -I http://100.96.78.56:3010/'` + `nginx -t && systemctl reload nginx` |
| `live: 200` but old content (yellow still, old loc) | Cloudflare cache (rare) or you forgot `docker save \| ssh` (built but didn't push) | Wait 5s + `curl -H "Cache-Control: no-cache"` + re-check `docker save` + verify boulder `docker images \| grep portfolio` timestamp |
| `chrome: not found` or screenshot blanks | Chrome binary moved | Use `/opt/google/chrome/chrome` exact path (exists on this host). If blank, try `sleep 3` longer before screenshot. |
| Tailscale SSH `needs approval` | GCP requires browser auth | Open `https://login.tailscale.com/a/...` URL shown in stderr in browser, approve, then retry |
| Build bakes but CSS hash same `235e97...` | Expected — Next.js content hash stable if change small. Do NOT rely on hash to verify deploy; grep CSS content `ddd6fe` instead |
| Terminal text overflows off-card | You made current line too long | Accept wrap (current design wraps) or abbreviate: keep ~30-40 chars `MS in CS (Network Eng) @ CU Boulder — 2025–27` alternative |
| `sshpass: command not found` | Not in PATH | `sudo apt-get install -y sshpass` (but it IS installed) |
| `docker: permission denied` on boulder | User not in docker group (but dheeraj is) | `ssh boulder 'sudo docker ...'` as fallback |

---

## 10. Session History (Minute Detail, Chronological)

**Initial state (pre-session):** Portfolio v3 existed but had older ordering (?) — not captured. First user ask: `What did we do so far?` → agent produced structured summary (objective, infra, design).

**Reorder #1:** User implied education after Meta/Versa. Agent split `EXPERIENCE` into `EXPERIENCE` (3) + `OTHER_EXPERIENCE` (5), moved `Education` after `Experience`, preview `1440x5400` screenshot, pushed `fdaf597...` → `6adcf572...` to boulder, live `200`.

**Neon #1 — Yellow (rejected):** User `highlight the coursework in CU boulder by some neon highliter`. Agent created `neon-coursework` with `rgba(232,255,71,0.045)` + pills `rgba(232,255,71,0.15)` + `#E8FF52` left bar + strong `0 0 36px` glow + `FEATURED COURSEWORK` label with dot. Built `0c22609`, preview `neon-hero.png`, `neon-education.png` zoom, mobile `390,6000` zoom, deployed to boulder `200`, live `200`. User rejected: `thats too bright and what os that yellow colour use subtle violet or something why do I have to say ever single design choice please choose wisely`.

**Neon #2 — Subtle Violet (accepted with label):** Agent replaced yellow with `rgba(167,139,250,0.055)` wash, `0.14` border, `0 0 14px` shadow, left bar `2px` `rgba(167,139,250,0.9)` `0 0 6px`, pills `0.10` `0.22` `#DDD6FE`, label `rgba(167,139,250,0.9)`. Built `221bbaf`, preview `violet-edu-zoom.png` + mobile zoom, deployed, live violet verified via `curl ... | grep ddd6fe`.

**Label removal:** User `you dont have to put like featured courses there just keep the highligher okay ?` Agent removed `<span class="neon-label"> Featured coursework` line from `page.js:438`, kept CSS (still defined). Built `703ae8ef`, preview `clean-edu-zoom.png`, deployed, live `200` clean (no `featured`).

**Reorder #2 + Terminal edits:**
- User `keep projects on top of other experience` → agent swapped `Header` nav (`03 other` ↔ `03 projects`) + `Projects()` `n="04"→"03"` + `OtherExperience()` `n="03"→"04"` + `Page()` order `Experience→Education→Other→Projects→Stack` → `Experience→Education→Projects→Other→Stack`. Built `795ac501` (not deployed alone — bundled with next).
- User `and even here loc boulder, co — 40.0150° N, 105.2705° W remove boulder just put based in united states and here current MS Network Eng @ CU Boulder — 2025–27 put MS in computer science (Network engineering)` → agent edited `Terminal()` `179` `loc` to `based in united states` and `183` `current` to `MS in Computer Science (Network Engineering) @ CU Boulder — 2025–27`. Built `6362c099`, preview `final-hero.png` + `final-mid.png`, verified order + `loc ok`/`current ok`/`old removed`. Deployed `docker save | ssh` → `boulder:200` + `live:200` + live order `projects<other` + `dd d6fe` CSS.

**Skill Pill + Hero Rewrite (2026-08-29 22:00-22:10):**
- User: `add like a headline or something thats (not in the skills file) something like on top kinda funky and robotic way, that says (skill : I can make it happen)` + funky arrow inspiration.
- Agent first built pill inside `Hero()` left column above `SOFTWARE...`: `div -rotate-[1.1deg] border-acc/20 bg-acc/[0.07] px-3.5 py-1.5` with dot `bg-acc`, `skill:` `text-dim`, `I can make it happen` `text-ink` + wavy underline `M1 3.5 Q30 0.5...` `text-acc/60` + small inside arrow `M2 10 C9 2.5...` `34×20`. Preview `skill-hero.png` `1440,1200` + `skill-mobile.png` `390,900` → user `ship it` → `00b4c3a7` → `boulder:200` `skill ok` → `live:200` `live skill ok`.
- User: `your arrow is a bit off` — agent changed arrow to `30×14 M2 7.5 C8 1.8...` `stroke 1.3` centered tip — `c24d3cf` → `boulder:200` `skill ok` → live verified `M2 7.5` but user said change not visible (subtle). Verified via `curl | grep M2 7.5` + headless `live-current-zoom.png`.
- User: `put the arrow outside and it should be subtle elegant` with hand sketch (pill with outside arrow loop down). Agent moved arrow outside: `28×28 -right-[30px] -top-[2px] hidden sm:block M2 6 C10 1.5...` `stroke 1.25` — `2b49202` → `boulder:200` `skill ok` → `live:200` `live outside-arrow present` `M2 6 C10 1.5`.
- User: `arrow should be a little bit pointing towards my name` + change `network engineer` → `network software engineer` with two lines (`Hey, I'm Dheeraj` line1, `— a network software engineer` line2). Agent: made left col `relative`, moved arrow to absolute outside pill `230×82 left-[42px] top-[14px] M222 10 C237 2...` + `h1` split `<br>` `sm:text-[36-40px]` (first attempt `40px` wrapped to 3 lines). Preview `hero-arrow2.png` too big overlapping — iterated to `165×68 left-[128px] M148 8 C162 1...` → still overlapping SYSTEMS, `36px` still 3 lines. Reduced to `sm:text-[36px] lg:text-[36px]` → two lines `— a network software engineer.` fits. `d832f1aea` → `db8204efa` → `boulder:200` `arrow2 ok` → `live:200` but user: `eww thats very wired just hook it up to the end you dont have to make it complex` — arrow was large diagonal crossing SOFTWARE.
- User: `remove entire pointer` — agent deleted SVG `28×22 M2 6 C10 1...` block, `pr-2` → `px-3.5 py-1.5`, built `...` → `boulder:200` `hook removed` → `live:200` `live hook removed` `no-hook-zoom.png` clean pill.
- User gave blue sketch: arrow from pill right edge wide loop to `j` in `Dheeraj`. Agent built `72×88 -right-[34px] M34 10 C54 1,66 14,40 64` → `new-arrow.png` still tight overlapping. Then widened to `78×96 -right-[36px] M34 10 C56 1,70 16,42 74` → `new-arrow2.png`. User: `no its still overlapping just look how much different they are` — tight vs wide sketch. User: `you have space right just fucking use it` — agent widened to `88×102 -right-[44px] M44 10 C68 0,84 16,42 84` → `wide.png` better but still sophisticated tight. Then to `128×108 -right-[68px] M60 10 C90 0,124 16,62 92` `M50 78 L62 92 L74 78` — excursion ~58px into gap, open curve, using space, `space.png` matches blue sketch (wide loop, clear of SYSTEMS). User: `tip of the arrow is not aligning just see the picture I gave you the tip of the line (arrow is wired)` — gap 2px `62,90` vs `62,92`. Agent fixed to `M60 10 C90 0,124 16,62 92` + `M50 80 L62 92 L74 80` aligned exactly. Built `tipfix` → `boulder:200` `tip aligned ok` → `live:200` `live tip ok` `live-new-zoom.png`.

**Final state codes (now):** Boulder `tip aligned` `M60 10 C90 0`, live `200`, skill pill + wavy underline + wide arrow to `j` + two-line hero `Hey, I'm Dheeraj / — a network software engineer.` + violet subtle + Projects before Other. Screenshots in `/tmp/opencode/space-zoom.png`, `tipfix-zoom.png`, `live-new-zoom.png`, etc.

**User current ask (this update):** `can you update the handoff` → this file updated to 2026-08-29 22:10 with §4.6-4.8 added.

---

## 11. File:Line Reference (Current)

- `portfolio/app/page.js:1-31`  — `EXPERIENCE`
- `portfolio/app/page.js:33-69` — `OTHER_EXPERIENCE`
- `portfolio/app/page.js:71-108` — `PROJECTS`
- `portfolio/app/page.js:116-149` — `Header()` (nav order, resume link)
- `portfolio/app/page.js:152-203` — `Terminal()` (current/loc edited)
- `portfolio/app/page.js:205-316` — `Hero()` (now 576 lines total: pill 210-260 + SOFTWARE 262 + h1 265-270 `Hey... network software engineer` `36px` + arrow 235-259 `128×108`)
- `portfolio/app/page.js:319-332` — `Highlights()`
- `portfolio/app/page.js:334-344` — `SectionLabel()`
- `portfolio/app/page.js:346-385` — `Experience()` (`n="01"`, `id="experience"`)
- `portfolio/app/page.js:388-427` — `OtherExperience()` (`n="04"`, `id="other"`)
- `portfolio/app/page.js:430-454` — `Projects()` (`n="03"`, `id="projects"`)
- `portfolio/app/page.js:456-478` — `Stack()` (`n="05"`)
- `portfolio/app/page.js:480-544` — `Education()` (CU Boulder card with `neon-coursework`, DSCE plain)
- `portfolio/app/page.js:557-576` — `Page()` (order: Experience, Education, Projects, OtherExperience, Stack)
- `portfolio/app/globals.css:1-12` — Tailwind + body radial
- `portfolio/app/globals.css:51-107` — subtle violet highlighter (`.neon-coursework`, `.neon-pill`, stale `.neon-label`)
- `portfolio/tailwind.config.js:8-22` — theme colors (acc violet)
- `Dockerfile:1-26` — multi-stage standalone, `PORT=3010`, `HOSTNAME=0.0.0.0`, `COPY portfolio/...`
- `/home/dheeraj/Desktop/portfolio_using_AI/cv.md` — not auto-synced; manual copy if resume facts change

---

## 12. Credential & Access Summary (Do NOT expose externally)

- **Boulder:** `dheeraj@100.96.78.56` / `sshpass -p '2202'` — root is `dheeraj` with docker; no sudo needed for docker (but nginx on GCP needs sudo)
- **GCP:** `dheeraj@100.118.37.46` — Tailscale SSH only; if tool says `needs approval`, open shown `https://login.tailscale.com/a/...` in browser, authorize, retry
- **Alt Boulder:** `100.90.188.77` same creds — avoid; primary is `100.96.78.56`
- **DO NOT** change passwords or Tailscale ACL; if user says deploy fails, check `tailscale status` on both

---

## 13. Next Agent Checklist (Before Any Reply)

- [ ] Read this handoff + `page.js` + `globals.css` fully before suggesting any edit.
- [ ] If user asks for any visual/content change: edit `page.js`/`globals.css`, then **build → preview on :3012 → screenshot → deploy → live verify** — never skip preview.
- [ ] Keep subtle violet on-theme — never re-introduce bright yellow unless user explicitly says "make it bright yellow".
- [ ] Keep Projects **above** Other Experience (`03 projects`, `04 other`) and Education **right after** Experience (`02`), as currently.
- [ ] Keep `loc = based in united states` and `current = MS in Computer Science (Network Engineering) @ CU Boulder — 2025–27` — do not revert to coordinates.
- [ ] Keep pill `skill: I can make it happen` + wavy underline + natural arch arrow `M 2 12 C 28 2, 68 36, 36 85` pointing directly at the dot of `j` in `Dheeraj` without overlapping `SOFTWARE AND NETWORK SYSTEMS`.
- [ ] Keep hero `Hey, I'm Dheeraj<br>— a network software engineer.` two lines at `36px` — do not revert to `network engineer` single line or `44px` (wraps to 3).
- [ ] After deploy, always run `boulder:200` + `live:200` + `grep -q "I can make it happen"` + `grep -q "network software engineer"` + `grep -q "M 2 12 C 28 2"` + python order + CSS grep and report.

---

## 14. Quick Command Pasteboard (for next agent)

```bash
# 1. Edit
# (after Read)
# Edit portfolio/app/page.js and/or portfolio/app/globals.css

# 2. Build
docker build -t portfolio-v3:latest -f Dockerfile .  # workdir=/home/dheeraj/Desktop/portfolio_using_AI

# 3. Preview
docker rm -f pf-preview >/dev/null 2>&1; docker run -d --name pf-preview -p 3012:3010 portfolio-v3:latest && sleep 3 && curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3012/

# 4. Screenshot
/opt/google/chrome/chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1440,3400 --screenshot=/tmp/opencode/preview.png "http://127.0.0.1:3012/" 2>/dev/null

# 5. Deploy
docker save portfolio-v3:latest | gzip | sshpass -p '2202' ssh -o StrictHostKeyChecking=accept-new dheeraj@100.96.78.56 'gunzip | docker load'
sshpass -p '2202' ssh dheeraj@100.96.78.56 'docker rm -f portfolio 2>/dev/null; docker run -d --name portfolio --restart unless-stopped -p 3010:3010 portfolio-v3:latest && sleep 3 && curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3010/'

# 6. Verify live
curl -s -H "Cache-Control: no-cache" https://dheerajgajula.com | grep -q "based in united states" && echo ok
curl -s -H "Cache-Control: no-cache" https://dheerajgajula.com | grep -q "I can make it happen" && echo "skill ok"
curl -s -H "Cache-Control: no-cache" https://dheerajgajula.com | grep -q "network software engineer" && echo "heading ok"
curl -s https://dheerajgajula.com | grep -q "M 2 12 C 28 2" && echo "arrow ok"
curl -s https://dheerajgajula.com | python3 -c "import sys; t=sys.stdin.read(); ids=['id=\"experience\"','id=\"education\"','id=\"projects\"','id=\"other\"','id=\"stack\"']; print('OK' if [t.index(i) for i in ids]==sorted([t.index(i) for i in ids]) else 'WRONG')"
```

---

*End of handoff. Keep this file updated after every deploy (append to §10 History + update §2/§5 if infra/content changes).*
