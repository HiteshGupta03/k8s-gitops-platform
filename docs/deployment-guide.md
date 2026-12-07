# Deployment Guide

This guide documents the repeatable deployment path. The current EKS node group is intentionally scaled to zero for cost control. Do not run the live deployment steps unless you have decided to incur the resulting AWS charges.

## 1. Prerequisites

- AWS CLI authenticated to account `597692077614`, region `ap-south-1`.
- Terraform version compatible with the repository's `required_version` (check `infrastructure/terraform/versions.tf`).
- `kubectl`, Helm 3/4 compatible with the charts, Git and Docker.
- Access to the three GitHub repositories.
- Required application credentials supplied through secure Kubernetes Secrets; never commit their values.

## 2. Infrastructure provisioning

Terraform root: `infrastructure/terraform/environments/dev`.

```powershell
Set-Location infrastructure/terraform/environments/dev
terraform init
terraform validate
terraform plan -out=dev.tfplan
terraform show dev.tfplan
# Review the plan carefully before applying.
terraform apply dev.tfplan
```

The project uses an S3 remote backend. Confirm backend configuration and AWS identity before running Terraform. Never commit Terraform state, plans or local `*.tfvars` files. Do not apply a plan that unexpectedly destroys VPC, EKS, databases or retained storage.

## 3. Restore worker capacity only when required

Current cost-pause configuration is `minSize=0`, `desiredSize=0`, `maxSize=3`.

```powershell
aws eks update-nodegroup-config `
  --cluster-name k8s-capstone-dev `
  --nodegroup-name k8s-capstone-dev-workers `
  --scaling-config minSize=2,maxSize=3,desiredSize=2 `
  --region ap-south-1
```

Wait for the update to complete and verify the node group and EC2 workers. New workers receive new EC2 instance IDs; do not reuse the old SSM target ID.

## 4. Configure kubectl access

```powershell
aws eks update-kubeconfig --name k8s-capstone-dev --region ap-south-1 --alias capstone-eks
kubectl --context capstone-eks get nodes
```

The cluster API endpoint is access-restricted. If using SSM remote-host forwarding, first discover a current SSM-managed instance in the cluster VPC, use the current EKS endpoint hostname and port 443, and validate the tunnel before running kubectl. Do not hardcode old worker IDs or stale EKS private IPs. Retain the correct TLS server name in kubeconfig; do not disable certificate verification.

## 5. Deploy application configuration through Argo CD

The `k8s-gitops-config` repository contains the root App-of-Apps configuration and child Applications. Apply or refresh the root Application only after confirming the repository path, branch and destination cluster. Review AppProject source/destination restrictions and each child Application's sync policy.

Development applications should use the EKS overlay `values-eks-dev.yaml`, which selects ECR images. Staging and production foundation Applications automatically manage their respective namespaces and namespace-scoped RBAC. These foundation Applications do not provide a production application release approval gate. No production application workload release gate is currently verified. Before introducing production workloads, implement and test a separate approval mechanism, such as an explicitly controlled Argo CD sync or CI/CD environment approval.

## 6. Secrets

Create namespace-scoped Kubernetes Secrets through an approved secret-management process. Do not commit secret YAML containing credentials. Monitoring currently expects:

- `monitoring-grafana-admin`: `admin-user`, `admin-password`
- `alertmanager-slack`: `slack-webhook-url`

Application namespaces also require their respective application/database Secrets, as referenced by each Helm chart.

## 7. Monitoring deployment

The `monitoring` Argo CD Application installs `kube-prometheus-stack` chart version `94.4.0` using:

- `helm/monitoring/kube-prometheus-stack/values.yaml`
- `helm/monitoring/kube-prometheus-stack/values-eks.yaml`

The EKS overlay selects the `gp3` StorageClass, configures persistent storage and selects ServiceMonitors with label `release: monitoring`. The Grafana dashboard ConfigMap is under `k8s/monitoring/grafana-dashboards/`.

## 8. Post-deployment validation

```powershell
kubectl --context capstone-eks get nodes
kubectl --context capstone-eks get applications -n argocd
kubectl --context capstone-eks get pods -n mbeautycakes
kubectl --context capstone-eks get pods -n monitoring
kubectl --context capstone-eks get pvc -A
kubectl --context capstone-eks get servicemonitors -n mbeautycakes
kubectl --context capstone-eks get hpa -n mbeautycakes
```

Verify Prometheus targets for Auth, Catalog and Order; confirm both Node Exporter targets are up; open the Grafana custom dashboard; inspect Prometheus rules; and verify a controlled firing/resolved Slack notification test.

## 9. Pause after demo

To reduce worker compute costs, set the managed node group's minimum and desired capacity to zero:

```powershell
aws eks update-nodegroup-config `
  --cluster-name k8s-capstone-dev `
  --nodegroup-name k8s-capstone-dev-workers `
  --scaling-config minSize=0,desiredSize=0 `
  --region ap-south-1
```

Verify the update and ASG instance lifecycle before assuming compute charges have stopped. This does not remove EKS control-plane, ALB, EBS, public IPv4 or data-transfer charges. Preserve database volumes and Terraform remote state unless a reviewed backup-and-teardown plan explicitly says otherwise.
