# College Event Registration Portal – DevOps Starter

## What is this?
A tiny demo app to practice DevOps: Git/GitHub → Jenkins → Docker → Minikube → SonarQube → Trivy → Prometheus + Grafana.

## Run locally
```bash
cd backend
npm ci
npm start
# open http://localhost:3000/health
```
Open `frontend/index.html` in a browser to register.

## Docker
```bash
cd backend
docker build -t event-portal:local .
docker run -p 3000:3000 event-portal:local
```

## Minikube
```bash
minikube start --driver=docker
minikube image load event-portal:local
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
minikube service event-portal-svc --url
```

## Jenkins
Use the provided `Jenkinsfile`. Configure SonarQube and credentials as described earlier.