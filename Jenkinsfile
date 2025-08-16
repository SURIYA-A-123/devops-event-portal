pipeline {
  agent any
  environment {
    IMAGE  = "your-dockerhub-username/event-portal:${env.BUILD_NUMBER}"
    LATEST = "your-dockerhub-username/event-portal:latest"
  }
  stages {
    stage('Checkout'){ steps { checkout scm } }
    stage('Build'){ steps { dir('backend'){ sh 'npm ci' } } }
    stage('SonarQube'){
      steps {
        withSonarQubeEnv('sonarqube'){
          withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]){
            sh 'sonar-scanner -Dsonar.login=$SONAR_TOKEN'
          }
        }
      }
    }
    stage('Docker Build'){ steps { dir('backend'){ sh "docker build -t ${IMAGE} -t ${LATEST} ." } } }
    stage('Trivy Scan'){ steps { sh "trivy image --exit-code 0 --severity HIGH,CRITICAL ${IMAGE} || true" } }
    stage('Push Image'){
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DU', passwordVariable: 'DP')]){
          sh "echo $DP | docker login -u $DU --password-stdin"
        }
        sh "docker push ${IMAGE} && docker push ${LATEST}"
      }
    }
    stage('Deploy to Minikube'){
      steps {
        sh 'kubectl apply -f k8s/configmap.yaml'
        sh "kubectl set image deployment/event-portal backend=${LATEST} --record || kubectl apply -f k8s/deployment.yaml"
        sh 'kubectl apply -f k8s/service.yaml'
      }
    }
  }
}