# Deployment Guide

This guide documents the repeatable deployment path for the mBeautyCakes Kubernetes GitOps Platform.

> **Runtime snapshot (8 December 2026):** Terraform successfully updated the EKS managed node group `k8s-capstone-dev-workers` to `minSize=2`, `desiredSize=2` and `maxSize=3`. The final Terraform plan returned **No changes**. Both Kubernetes worker Nodes were confirmed `Ready` on 8 December 2026; recheck node readiness before a later demonstration. See [cost-estimate.md](cost-estimate.md) for the indicative Mumbai-region cost model. Do not run live deployment steps without reviewing the resulting AWS charges.

## 1. Prerequisites

- AWS CLI authenticated to your AWS account, with region `ap-south-1` configured.
- Terraform version compatible with `infrastructure/terraform/versions.tf` and the repository lock file.
- `kubectl`, Helm compatible with the charts, Git and Docker.
- Access to all three GitHub repositories.
- Required application and monitoring credentials supplied through secure Kubernetes Secrets; never commit their values.
- A local, ignored `terraform.tfvars` file in `infrastructure/terraform/environments/dev`. The file is excluded by `infrastructure/terraform/.gitignore`; do not commit it. Use actual VPC/subnet IDs, a restricted EKS API CIDR allowlist and the intended trusted IAM principal. Do not copy the documentation-only `198.51.100.10/32` placeholder from the example file.

## 2. Infrastructure provisioning and Terraform safety

Terraform root: `infrastructure/terraform/environments/dev`. The environment uses the S3 backend configured in `provider.tf` and S3 lockfile-based state locking.

```bash
cd infrastructure/terraform/environments/dev
terraform init -input=false -lockfile=readonly
terraform validate
terraform fmt -check -recursive ../../..
terraform plan -input=false -out=/tmp/k8s-capstone-dev.tfplan
terraform show -no-color /tmp/k8s-capstone-dev.tfplan
# Apply only after reviewing the exact saved plan and confirming its impact.
terraform apply -input=false /tmp/k8s-capstone-dev.tfplan
```

Before any plan or apply, confirm AWS identity, region, local variable values and the S3 backend key. Never commit Terraform state, plans or local `*.tfvars` files. Do not apply a plan that unexpectedly destroys or replaces the VPC, EKS cluster, databases, load balancer or retained storage.

The 8 December 2026 reconciliation is complete: Terraform apply changed only the managed node group's minimum capacity from zero to two (0 added, 1 changed, 0 destroyed), and the subsequent plan reported **No changes**. That result describes the configuration at that verification point; make a fresh plan before a future infrastructure change.

## 3. Verify or restore worker capacity

The current Terraform intent is `minSize=2`, `desiredSize=2`, `maxSize=3` with `m7i-flex.large` workers. Verify the live node group before deploying:

```bash
aws eks describe-nodegroup --cluster-name k8s-capstone-dev --nodegroup-name k8s-capstone-dev-workers --region ap-south-1 --query 'nodegroup.{Status:status,Scaling:scalingConfig,Health:health}' --output json
```

If the environment was deliberately cost-paused, restore `node_min_size = 2` and `node_desired_size = 2` in the local ignored `terraform.tfvars`, create and inspect a saved Terraform plan, then apply only that reviewed plan. Wait for the node group to become `ACTIVE`, and verify the Kubernetes Nodes become `Ready`. A direct AWS CLI scaling change is temporary and creates Terraform drift if the local Terraform inputs do not match.

## 4. Configure kubectl access

```bash
aws eks update-kubeconfig --name k8s-capstone-dev --region ap-south-1 --alias capstone-eks
kubectl --context capstone-eks get nodes -o wide
```

The cluster API endpoint is access-restricted. If using SSM remote-host forwarding, first discover a current SSM-managed instance in the cluster VPC, use the current EKS endpoint hostname and port 443, and validate the tunnel before running `kubectl`. Do not hardcode old worker IDs or stale EKS private IPs. Retain the correct TLS server name in kubeconfig; do not disable certificate verification.

## 5. Deploy application configuration through Argo CD

The `k8s-gitops-config` repository contains the root App-of-Apps configuration and child Applications. Apply or refresh the root Application only after confirming the repository path, branch and destination cluster. Review AppProject source/destination restrictions and each child Application's sync policy.

Development applications should use the EKS overlay `values-eks-dev.yaml`, which selects ECR images. Staging and production foundation Applications manage their respective namespaces and namespace-scoped RBAC. These foundation Applications do not provide a production application release approval gate. No production application workload release gate is currently verified. Before introducing production workloads, implement and test a separate approval mechanism, such as an explicitly controlled Argo CD sync or CI/CD environment approval.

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

```bash
kubectl --context capstone-eks get nodes
kubectl --context capstone-eks get applications -n argocd
kubectl --context capstone-eks get pods -n mbeautycakes
kubectl --context capstone-eks get pods -n monitoring
kubectl --context capstone-eks get pvc -A
kubectl --context capstone-eks get servicemonitors -n mbeautycakes
kubectl --context capstone-eks get hpa -n mbeautycakes
```

Verify Prometheus targets for Auth, Catalog and Order; confirm both Node Exporter targets are up; open the Grafana custom dashboard; inspect Prometheus rules; and verify a controlled firing/resolved Slack notification test. The recorded Slack test was synthetic and should be described that way.

## Live EKS ingress and HPA verification

The frontend hostname is `https://app.mbeautycakes.in`.

Verify the live Ingress, HTTPS response and Catalog HPA:

```powershell
kubectl --context capstone-eks get ingress -n mbeautycakes -o wide
curl.exe -I https://app.mbeautycakes.in/
kubectl --context capstone-eks get hpa -n mbeautycakes -o wide
kubectl --context capstone-eks describe hpa catalog-service -n mbeautycakes
```

On 8 December 2026, the HTTPS frontend root returned `200 OK`.
The Catalog HPA showed two replicas, minimum two, maximum eight,
CPU 12%/70% and memory 27%/80% at the observation time.
These values change with workload and must be rechecked before
a later demonstration.

The EKS HPA metrics were verified live. The recorded load-driven
scale-up and scale-down sequence is from local Kubernetes, not
an EKS load test.

## 9. Pause workers after the demo

The live Terraform intent is currently two minimum and desired workers. If you need a durable cost pause after collecting the required evidence:

1. Back up the local ignored `terraform.tfvars` file outside the repository.
2. Change `node_min_size` and `node_desired_size` to `0`, leaving `node_max_size = 3`.
3. Run `terraform plan -out=/tmp/k8s-capstone-dev-pause.tfplan` and inspect it with `terraform show -no-color /tmp/k8s-capstone-dev-pause.tfplan`.
4. Apply only the reviewed saved plan. The expected scope should be the node group's scaling configuration, not deletion of the cluster or persistent storage.
5. Verify the managed node group update, Auto Scaling Group and EC2 instance lifecycle. Confirm workers are actually terminated before assuming EC2 compute/root-volume charges have stopped.

To resume, restore `node_min_size = 2` and `node_desired_size = 2` in the same local file, review a fresh plan and apply the saved plan. Wait for worker Nodes to become `Ready`.

Avoid changing only the AWS node group through the console/CLI unless you intentionally plan to reconcile the resulting drift. Scaling workers to zero does **not** remove EKS control-plane, ALB, public IPv4, persistent EBS, CloudWatch, ECR, data-transfer or other retained-resource charges. Preserve MySQL PVC data and Terraform remote state. Never run `terraform destroy` as a cost-pause shortcut.
