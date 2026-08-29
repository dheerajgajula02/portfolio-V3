pipeline {
    agent any

    triggers {
        githubPush()
        pollSCM('H/2 * * * *')
    }

    environment {
        CONTAINER_NAME = 'portfolio'
        IMAGE_NAME     = 'portfolio-v3:latest'
        PORT           = '3010'
    }

    stages {
        stage('1. Checkout Code') {
            steps {
                echo "=== Checking out repository from GitHub ==="
                checkout scm
            }
        }

        stage('2. Build Docker Image') {
            steps {
                echo "=== Building Docker image ${IMAGE_NAME} ==="
                sh """
                    docker build -t ${IMAGE_NAME} -f Dockerfile .
                """
            }
        }

        stage('3. Deploy Container') {
            steps {
                echo "=== Deploying container ${CONTAINER_NAME} on port ${PORT} ==="
                sh """
                    docker rm -f ${CONTAINER_NAME} 2>/dev/null || true
                    docker run -d --name ${CONTAINER_NAME} --restart unless-stopped -p ${PORT}:${PORT} ${IMAGE_NAME}
                """
            }
        }

        stage('4. Health Check') {
            steps {
                echo "=== Verifying deployment health ==="
                sh """
                    sleep 3
                    STATUS=\$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:${PORT}/)
                    echo "[+] Local Container HTTP Status: \${STATUS}"
                    if [ "\${STATUS}" != "200" ]; then
                        echo "[-] Health check failed with HTTP \${STATUS}"
                        exit 1
                    fi
                    echo "[+] Portfolio deployment is healthy and serving HTTP 200!"
                """
            }
        }
    }

    post {
        success {
            echo "[✓] Portfolio CI/CD Pipeline succeeded. Live at https://dheerajgajula.com"
        }
        failure {
            echo "[✗] Portfolio CI/CD Pipeline failed! Check logs above."
        }
    }
}
