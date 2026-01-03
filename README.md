# # Getting Started with Node/Express/Prometheus/Grafana/K8S/Docker Example 

This project helps us understand how the prometheus client allows us to pull metrics periodically (say every 5000 milliseconds) to gather data on our running services/endpoint and publish metrics via Grafana interface dashboard. Note that: 
With prometheus we get the /metrics endpoint to scrape the metrics but no visualization
With Grafana we can visualize the metrics 

![Kubernetes Prometheus Grafana](ServiceArchitecture.png)

## Installation/Configuration Steps

To run, node --watch index.js and you can check http://localhost:3001/metrics for the metrics endpoint
Remember to install prom-client package using npm install prom-client
You can then use Prometheus to scrape the /metrics endpoint and Grafana to visualize the data.
Also, ensure you have Prometheus and Grafana set up in your Kubernetes cluster to monitor this application.
Also, leverage Docker Desktop, Minikube (local K8S) and Helm for easier package manager handling for K8S (and uses charts as its package format)

## Steps to create Docker image and DockerHub registry
To create docker image, create a Dockerfile and use docker build -t rajnishbhatia19/node-monitoring-k8s-tutorial .
Then push to a container registry like DockerHub or Azure Container Registry using docker push rajnishbhatia19/node-monitoring-k8s-tutorial

## To create Kubernetes deployment and Service
To create Kubernetes deployment.yaml file, you can use the following command with k8s folder: 
> kubectl create deployment node-app --image=rajnishbhatia19/node-monitoring-k8s-tutorial --dry-run=client -o yaml > deployment.yaml

To run this replica in multiple pods, just change the number of replicas within the deployment.yaml file from 1 to 2 or more (as needed)
Next we will apply the dry-run config from above that we loaded into the file using the following command: 
> kubectl apply -f k8s/deployment.yaml

Next to create kubectl service, run the following command to expose a port on the node-app. You can choose Node-port or Cluster-IP

> kubectl expose deployment node-app --port=3001 --target-port=3001 --type=NodePort --dry-run=client -o yaml > service.yaml 
> kubectl apply -f service.yaml

### How to Run Node.js app in the default namespace
Run your local docker desktop K8S cluster or Minikube and use kubectl to deploy the application
Run minikube start to start the cluster
Finally, create K8S deployment and service files to deploy the application to your K8S cluster.

To check deployment, use: 
> kubectl get all 

## Step 3: To install Prometheus Server on Kubernetes cluster using Helm package manager for Kubernetes k8s
Go to Helm site and install helm, find and download the artifact required (prometheus in this case using the commands provided on site)
> brew install helm


### To get repo info, 
> helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
> helm repo update

### To install prometheus, use the following command
> helm install prometheus prometheus-community/prometheus --namespace montioring --create-namespace --set server.service.type=NodePort \ --set server.service.nodePort=30090 --set alertmanager.enabled=false

### Now to scrape our Node.js app
> kubectl get all -n monitoring
To edit configmap, 
> kubectl edit configmap prometheus-server -n monitoring 
In the config map, look for scrap config - and add the name of our app
press <i>
- job_name: 'node-app'
static_configs:
- targets: ['node-app.default.svc.cluster.local:3001']

### Restart KubeCtl
> kubectl rollout restart deployment prometheus-server -n monitoring
### Next do port forwarding
> kubectl port-forward svc/prometheus-server 9090:80 -n monitoring
### To check in browser, use the following url: 
http://127.0.0.1:9090/query 
### To query, type any parameter, like container_cpu_usage_seconds
 container_cpu_user_seconds_total (type cpu to find it)
 Ctrl-f to find node-app

The above data or the data at url 127.0.0.1:9090/metrics is just pure metrics (no visualization yet, which will come through grafana)

## Next is Grafana dashboard
From Helm's Artifacthub.io/packages/helm/grafana/grafana find the get repo info and install commands like
> helm repo add grafana https://grafana.github.io/helm-charts
> helm repo-update

### To install grafana
helm install grafana grafana/grafana --namespace monitoring --set service.type=NodePort --set service.nodePort=30091 --set persistence.enabled=false

### To get userid and <pwd>
userid - admin
pwd is dynamic - so use the following command in your local environment to find your local password
> kubectl get secret --namespace monitoring grafana -o jsonpath="{.data.admin-password}" | base64 --decode; echo

To check services running, in kubectl: 
> kubectl get all -n monitoring

## Last step is to forward the port 
kubectl port-forward service/grafana 3000:80 -n monitoring

## How to access the application, we'll run the port forwarding
> kubectl port-forward svc/node-app 8080:3001

http://127.0.0.1:3000/login 
admin and your local generated password
![Grafana View1](Grafana_View1.png)

### Add Data Sources
Add Server IP and Prometheus-Server name 

### Add Dashboard
11159 
Add Server prometheus-server info
![Grafana Dashboard Config 2](Grafana_View2.png)

And now you can see the dashbaord
![Grafana Dashboard Config 3](Grafana_View3.png)
![Grafana Dashboard Config 4](Grafana_View4.png)

### To generate fake data, on prompt you can write a curl command to generate traffic and see the spike in your grafana dashboard:
> while true; do curl http://127.0.0.1:8080; sleep 0.2; done

With the spike in metrics endpoint being called, you can see the spike in your grafana dashboard as follows: 
![Grafana Dashboard Spike](Grafana_View5.png)

Then by going into the browser, you will see 127.0.0.1/8080 - the main server message shows up (Node.js Monitoring in Kubernetes using Prometheus and Grafana)
Also, you can check 127.0.0.1/8080/metrics

// vCode=VIf48M93nCU