# Handoff: dheerajgajula.com

**Live:** https://dheerajgajula.com · **Repo:** `dheerajgajula02/portfolio-V3` (deploy branch `master`)

## Shipping a change

Push to `master`. That is the whole process. Within a few minutes the change is live, or the
build fails and the previous release keeps serving.

```
git push (master)
  └─ GitHub webhook → https://jenkins.dheerajgajula.com/github-webhook/
       └─ Jenkins job personal_pipelines/portfolio-v3-deploy (boulderserver, built-in node)
            1. Checkout          commit SHA becomes the image tag
            2. Lint CI scripts   sh -n ci/*.sh
            3. Build image       docker build → portfolio-v3:<sha>  (npm ci + next build inside)
            4. Test candidate    ci/candidate.sh: run on a random loopback port, read-only, smoke test
            5. Deploy            ci/deploy.sh: swap container "portfolio" on :3010, smoke test, roll back on failure
            6. Verify public     ci/smoke.sh against https://dheerajgajula.com, expects the new SHA
            7. Prune             keep the newest three portfolio-v3:<sha> images
```

The job reads the pipeline from this repo's `Jenkinsfile` ("Pipeline script from SCM"), so
pipeline changes are reviewed and versioned like code. A 15-minute SCM poll backs up the webhook.

The smoke test (`ci/smoke.sh`) checks that the page renders with the name, that its stylesheet
and `/dheeraj_gajula_resume.pdf` are served, and that `/version.txt` returns the expected commit.
`version.txt` is written at build time from the `REVISION` build arg, so
`curl https://dheerajgajula.com/version.txt` always tells you what is live.

## Serving path

```
browser → Cloudflare (proxied DNS) → GCP VM instance-20260827-204955 (nginx, TLS via certbot)
        → Tailscale 100.96.78.56:3010 → boulderserver, Docker container "portfolio" (node, :3012 inside)
```

nginx's `dheerajgajula.com` server block proxies to `http://100.96.78.56:3010`. Keep the host
port at 3010 unless nginx is changed too.

## Rolling back by hand

`ci/deploy.sh` keeps the replaced container, stopped, as `portfolio-previous`, and the last three
images stay tagged by SHA:

```sh
# on boulderserver
docker image ls portfolio-v3
sh ci/deploy.sh portfolio-v3:<older-sha> <older-sha>
```

Or revert the commit and push; the pipeline redeploys it.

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
