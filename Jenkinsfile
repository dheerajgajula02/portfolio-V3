// dheerajgajula.com: built, tested and released by the home Jenkins (https://jenkins.dheerajgajula.com).
//
//   push to master   -> fresh builder container -> image -> candidate test -> our registry
//                       -> staging copy https://portfolio-master-int.dhcp.win -> AI tests (job websites/portfolio/ai-tests)
//                       -> live on CT 240 only if the AI tests allow it (only the "portfolio" container is swapped, ~2 s,
//                       automatic rollback) -> public check -> email (with the AI test result)
//   push to a branch -> same build and test -> preview at https://portfolio-<branch>-int.dhcp.win (NetBird only)
//                       -> AI tests on the preview -> email with the link. The live site is not touched; the preview is
//                       removed after the merge.
// WHERE it is built = the Command Center, tab "Builds": Jenkins (a throwaway builder at home) or GitHub Actions
// (.github/workflows/home-build.yml builds + tests the image on GitHub; Jenkins waits for it; Jenkins builds it here if
// GitHub can't). Everything after the build (staging, AI tests, live) always runs here.
// AI tests = the plain-English files in ai-tests/ (edit them here or on the Command Center). What a red / yellow result
// does (stop, warn, nothing) is the switch for this site on the Command Center; Normal if it can't be reached.
//
// Shared steps (ciRun, ciBuild, ciBuilder, ciImage, ciPush, deploySite, siteCheck, rollbackSite, previewSite, prunePreviews, aiTest):
// github.com/dheerajgajula02/jenkins-library. Secrets: the vault (ci@vault.home), never this repo.
@Library('homelab') _

def SITE = 'portfolio'                        // site name in the deploy APIs (CT 240 live, CT 248 previews)
def REPO = 'portfolio-v3'                     // image name in our registry
def PUBLIC_URL = 'https://dheerajgajula.com'

properties([
    disableConcurrentBuilds(),
    buildDiscarder(logRotator(numToKeepStr: '30')),
])

ciRun(site: SITE, siteName: 'dheerajgajula.com', publicUrl: PUBLIC_URL, timeoutMinutes: 90) {
    // 1) build, test, push: on GitHub Actions or on a throwaway builder here (Command Center, tab Builds). The builder is
    //    deleted before anything touches the live site. The steps below are the home builder's.
    ciBuild(site: SITE, repo: REPO, github: 'dheerajgajula02/portfolio-V3',
            cpu: 4, memoryMB: 4096) {           // Next.js build needs ~3 GB; 4 cores roughly halve the build time
        stage('Checkout') {
            ciCheckout()                        // sets env.REVISION (+ commit details for the email)
        }
        stage('Lint CI scripts') {
            sh 'for f in ci/*.sh; do sh -n "$f"; done'
        }
        stage('Build image') {
            ciImage(repo: REPO, tag: env.REVISION)
        }
        stage('Test candidate') {
            sh 'sh ci/candidate.sh "$IMAGE" "$REVISION"'
        }
        stage('Push image') {
            ciPush(repo: REPO, tag: env.REVISION)
        }
    }
    // 2) release, from Jenkins itself (deploy tokens never reach the builder)
    if (env.BRANCH_NAME == 'master') {
        stage('Staging copy') {
            previewSite(site: SITE, branch: 'master', tag: env.REVISION, staging: true)
        }
        stage('AI tests') {
            aiTest(site: SITE, url: env.STAGING_URL, kind: 'staging')   // stops here (nothing goes live) if the switch says so
        }
        stage('Deploy live') {
            deploySite(site: SITE, tag: env.REVISION)
        }
        stage('Verify public site') {
            try {
                siteCheck(url: PUBLIC_URL, revision: env.REVISION, text: 'Dheeraj Gajula',
                          paths: ['/dheeraj_gajula_resume.pdf'], cssAsset: true, attempts: 30)
            } catch (e) {
                rollbackSite(site: SITE)
                env.CI_ROLLED_BACK = 'yes'
                throw e
            }
        }
        stage('Remove merged previews') {
            removePreview(site: SITE, branch: 'master')                 // the staging copy is not needed any more
            prunePreviews(site: SITE, siteName: 'dheerajgajula.com', repo: 'dheerajgajula02/portfolio-V3')
        }
    } else {
        stage('Preview') {
            previewSite(site: SITE, branch: env.BRANCH_NAME, tag: env.REVISION)
        }
        stage('AI tests') {
            aiTest(site: SITE, url: env.PREVIEW_URL, kind: 'preview')
        }
    }
}
