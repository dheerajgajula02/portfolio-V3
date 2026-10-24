// dheerajgajula.com: a push to master is built, tested and live in a few minutes.
//
// GitHub webhook → Jenkins (boulderserver) → image tagged with the commit →
// candidate container smoke-tested on loopback → swapped in on :3010 with
// rollback → verified through GCP nginx and Cloudflare at the public URL.
pipeline {
    // Docker runs on the controller host, which is also the serving host.
    agent { label 'built-in' }
    options {
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
        timestamps()
        timeout(time: 20, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }
    triggers {
        githubPush()
        // safety net in case a webhook delivery is missed
        pollSCM('H/15 * * * *')
    }
    environment {
        IMAGE_REPOSITORY = 'portfolio-v3'
        CONTAINER_NAME   = 'portfolio'
        HOST_PORT        = '3010'
        PUBLIC_URL       = 'https://dheerajgajula.com'
    }
    stages {
        stage('Checkout') {
            steps {
                deleteDir()
                checkout scm
                script {
                    env.REVISION = sh(script: 'git rev-parse HEAD', returnStdout: true).trim()
                    env.IMAGE = "${env.IMAGE_REPOSITORY}:${env.REVISION}"
                }
                sh 'git --no-pager log -1 --format="%h %an: %s"'
            }
        }
        stage('Lint CI scripts') {
            steps {
                sh 'for f in ci/*.sh; do sh -n "$f"; done'
            }
        }
        stage('Build image') {
            steps {
                sh 'docker build --pull --build-arg "REVISION=$REVISION" -t "$IMAGE" .'
            }
        }
        stage('Test candidate') {
            steps {
                sh 'sh ci/candidate.sh "$IMAGE" "$REVISION"'
            }
        }
        stage('Deploy') {
            steps {
                sh 'sh ci/deploy.sh "$IMAGE" "$REVISION"'
                sh 'docker tag "$IMAGE" "$IMAGE_REPOSITORY:latest"'
            }
        }
        stage('Verify public site') {
            steps {
                sh 'sh ci/smoke.sh "$PUBLIC_URL" "$REVISION" 30'
            }
        }
        stage('Prune old images') {
            steps {
                // keep the newest three releases for manual rollback
                sh '''
                    docker image ls "$IMAGE_REPOSITORY" --format '{{.Tag}}' \
                        | grep -E '^[0-9a-f]{40}$' | tail -n +4 \
                        | while read -r tag; do docker rmi "$IMAGE_REPOSITORY:$tag" >/dev/null 2>&1 || true; done
                '''
            }
        }
    }
    post {
        success { echo "Live at ${env.PUBLIC_URL} (${env.REVISION})" }
        failure { echo 'Pipeline failed. If it failed during Deploy, the previous container was restored.' }
    }
}
