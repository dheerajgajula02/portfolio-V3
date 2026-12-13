// dheerajgajula.com: built, tested and released by the home Jenkins (https://jenkins.dheerajgajula.com).
//
//   push to master   -> fresh builder container -> image -> candidate test -> our registry -> live on CT 240
//                       (only the "portfolio" container is swapped, ~2 s, automatic rollback) -> public check -> email
//   push to a branch -> same build and test -> preview at https://portfolio-<branch>-int.dhcp.win (NetBird only)
//                       -> email with the link. The live site is not touched; the preview is removed after the merge.
//
// Shared steps (ciRun, ciBuilder, ciImage, ciPush, deploySite, siteCheck, rollbackSite, previewSite, prunePreviews):
// github.com/dheerajgajula02/jenkins-library. Secrets: the vault (ci@vault.home), never this repo.
@Library('homelab') _

def SITE = 'portfolio'                        // site name in the deploy APIs (CT 240 live, CT 248 previews)
def REPO = 'portfolio-v3'                     // image name in our registry
def PUBLIC_URL = 'https://dheerajgajula.com'

properties([
    disableConcurrentBuilds(),
    buildDiscarder(logRotator(numToKeepStr: '30')),
])

ciRun(site: SITE, siteName: 'dheerajgajula.com', publicUrl: PUBLIC_URL) {
    // 1) throwaway builder: build, test, push. It is deleted before anything touches the live site.
    ciBuilder(cpu: 4, memoryMB: 4096) {         // Next.js build needs ~3 GB; 4 cores roughly halve the build time
        stage('Checkout') {
            checkout scm
            env.REVISION = sh(script: 'git rev-parse HEAD', returnStdout: true).trim()
            env.CI_COMMIT_LINE = sh(script: 'git --no-pager log -1 --format="%h %an: %s"', returnStdout: true).trim()
            echo env.CI_COMMIT_LINE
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
            prunePreviews(site: SITE, repo: 'dheerajgajula02/portfolio-V3')
        }
    } else {
        stage('Preview') {
            previewSite(site: SITE, branch: env.BRANCH_NAME, tag: env.REVISION)
        }
    }
}
