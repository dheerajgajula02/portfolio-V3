# Handoff: dheerajgajula.com

**Live:** https://dheerajgajula.com · **Repo:** `dheerajgajula02/portfolio-V3` (deploy branch `master`)

## Shipping a change

- **Push to `master`** = live in about 3 minutes, or the build fails and the previous release keeps serving.
- **Push to any other branch** = a preview at `https://portfolio-<branch>-int.dhcp.win` (NetBird only) and an email
  with the link; the live site is not touched. The preview is removed once the branch is merged into master (or deleted).

```
git push
  └─ GitHub webhook (signed) → https://jenkins.dheerajgajula.com/github-webhook/
       └─ Jenkins (pve-main CT 243), job Websites » dheerajgajula.com (websites/portfolio), this repo's Jenkinsfile
            fresh builder container (clone of CT 9000, 4 cores / 4 GB) for steps 1-5, deleted before step 6
            1. Checkout          commit SHA becomes the image tag
            2. Lint CI scripts   sh -n ci/*.sh
            3. Build image       docker buildx (npm via the home cache, build cache in our registry)
            4. Test candidate    ci/candidate.sh: run on a random loopback port, read-only, smoke test
            5. Push image        registry-int.dhcp.win/portfolio-v3:<sha>
            master:  6. Deploy live      deploy API on CT 240 swaps ONLY the "portfolio" container (~2 s), rolls back if unhealthy
                     7. Verify public    siteCheck (same checks as ci/smoke.sh) against https://dheerajgajula.com, expects the new SHA (rollback if not)
                     8. Remove previews  of branches already merged into master
            branch:  6. Preview          deploy API on CT 248 → https://portfolio-<branch>-int.dhcp.win
       └─ email for every deploy, preview and failure (with a build report: stage times, CPU/RAM/disk of the builder)
```

Shared pipeline steps live in `github.com/dheerajgajula02/jenkins-library`; secrets only in the vault (ci@vault.home).
The smoke test (`ci/smoke.sh`) checks that the page renders with the name, that its stylesheet
and `/dheeraj_gajula_resume.pdf` are served, and that `/version.txt` returns the expected commit.
`version.txt` is written at build time from the `REVISION` build arg, so
`curl https://dheerajgajula.com/version.txt` always tells you what is live.

## Serving path

```
browser → Cloudflare (proxied DNS) → GCP VM instance-20260827-204955 (nginx, TLS via certbot)
        → NetBird → home router (OpenWrt) → pve-main CT 240 "web" 10.10.0.40:3010 → Docker container "portfolio" (node, :3012 inside)
```

CT 240 also runs the other sites; a deploy only touches this one container (`/opt/sites/portfolio/compose.yml`).
Keep the host port at 3010 unless the GCP nginx block is changed too.

## Rolling back by hand

- Jenkins: Websites » dheerajgajula.com: roll back (one click = previous release; again = forward), or revert the commit and push.
- Deploy API (from Jenkins only): `rollbackSite(site: 'portfolio')` goes back to the previous release;
  CT 240 keeps the last three releases locally and the registry keeps all of them.

## Working on the site

```
portfolio/
  app/page.js              page structure (server component)
  app/data/profile.js      all copy: roles, projects, traits, toolbox
  app/data/scenes.js       topology replays shown beside each project
  app/components/          Fabric (hero), Loop, Replay, Hop
  app/globals.css          tokens (light/dark) and all styles
```

Next.js 16 with `output: 'standalone'`. Locally: `cd portfolio && npm ci && npm run build && npm start`
(serves on :3012). `cv.md` is the résumé source and is not wired into the page.
