# Kubernetes GitOps Platform — mBeautyCakes

A DevOps capstone implementing a containerized mBeautyCakes application on Amazon EKS with Terraform, Helm, Argo CD and Prometheus/Grafana monitoring.

> **Runtime status (7 December 2026):** the EKS managed node group `k8s-capstone-dev-workers` was verified ACTIVE with `minSize=0`, `desiredSize=2` and `maxSize=3`. Both Kubernetes worker Nodes were `Ready`. This is the latest verified state in this project session; recheck AWS before a later demonstration because capacity may change. The EKS control plane and retained AWS resources may still incur charges.

## Project at a glance

- Four application workloads: React/Nginx frontend, Auth API, Catalog API and Order API.
- Separate MySQL databases for Auth, Catalog and Orders.
- AWS infrastructure provisioned with Terraform, including VPC, EKS, managed node group, IAM roles/access entries and S3 remote state.
- Images stored in Amazon ECR and deployed with four Helm charts.
- Argo CD App-of-Apps configuration maintained in a separate GitOps repository.
- Staging and production namespaces with namespace-scoped RBAC foundations and IAM role mappings.
- kube-prometheus-stack with Prometheus, Grafana, Alertmanager, kube-state-metrics and Node Exporter.
- ServiceMonitor integration for Auth, Catalog and Order services.
- Catalog HPA configured for 2–8 replicas with CPU and memory targets.
- Slack firing and resolved notification delivery verified with a synthetic test alert.

## Related repositories

| Repository | Purpose |
|---|---|
| [k8s-gitops-platform](https://github.com/HiteshGupta03/k8s-gitops-platform) | Application source, Dockerfiles, Helm charts, Terraform and platform documentation |
| [k8s-gitops-config](https://github.com/HiteshGupta03/k8s-gitops-config) | Argo CD Applications/AppProjects, namespaces and environment RBAC |
| [k8s-ansible-config](https://github.com/HiteshGupta03/k8s-ansible-config) | Separate Ansible configuration repository; complete its roles/playbooks and validation before claiming the Ansible assignment requirement as finished |

## Architecture

See [implemented platform architecture](docs/architecture/microservices-architecture.md), [architecture diagram](docs/architecture/architecture.mmd) and [GitOps workflow](docs/architecture/gitops-workflow.mmd).

## Repository structure

```text
k8s-gitops-platform/
├── applications/                 # Frontend and microservice source
├── helm/
│   ├── auth-service/
│   ├── catalog-service/
│   ├── frontend/
│   ├── order-service/
│   └── monitoring/kube-prometheus-stack/
├── infrastructure/terraform/     # Terraform root, environments and modules
├── k8s/monitoring/                # Grafana dashboard ConfigMap
├── docs/                          # Architecture, runbooks, demo and evidence
└── scripts/                       # Project automation scripts
```

## Implemented application components

| Component | Kubernetes service port | Container image tag in EKS overlay | Notes |
|---|---:|---|---|
| Frontend | 80 | `1.0.3` | React/Vite build served by Nginx |
| Auth Service | 5001 | `1.1.0` | Registration/login and JWT authentication; `auth_db` |
| Catalog Service | 5002 | `1.1.0` | Cake catalogue API; `catalog_db`; HPA 2–8 |
| Order Service | 5003 | `1.1.0` | Order management; `orders_db` |

The EKS overlays select ECR images and `gp3` for the application MySQL PVCs. The application Helm charts also define resource requests/limits and health probes. See each chart's `values.yaml` and `values-eks-dev.yaml` for the authoritative settings.

## GitOps and environments

- Argo CD is installed in the `argocd` namespace.
- The root `gitops-config` Application tracks `argocd/` in the GitOps repository.
- Child Applications deploy the four development Helm charts from this repository.
- Separate foundation Applications create `mbeautycakes-staging` and `mbeautycakes-production` namespaces and their RBAC objects.
- IAM roles are mapped through EKS access entries to the staging developer and production read-only Kubernetes groups.
- Catalog's Argo CD Application ignores Deployment replica drift so the HPA can manage replicas without Argo CD overwriting them.

All 11 child Applications are configured for automated sync and self-healing (`selfHeal: true`) with pruning disabled (`prune: false`). This includes the four Dev application workloads, Dev foundation, monitoring, monitoring foundation, Grafana dashboards, storage foundation, and Staging/Production foundation Applications.

The root `gitops-config` Application has automated sync with pruning disabled but `selfHeal: false`. It remains bootstrap-managed and is intentionally excluded from its own Kustomization.

The Staging and Production foundation Applications manage namespaces and namespace-scoped RBAC; they do not constitute a production application release approval gate.

On 7 December 2026, root revision `4b13854608c1ce18674d74b2b1c314b405379bd1` was verified Synced and Healthy. All 11 child Applications were verified Synced and Healthy with automated sync, self-healing enabled and pruning disabled.

## Monitoring implementation and evidence

The EKS monitoring release uses `kube-prometheus-stack` chart version `94.4.0`. EKS-specific overrides use `gp3` PVCs and select ServiceMonitors labelled `release: monitoring`.

- Prometheus: 3 GiB PVC, 3-day retention (configured in the EKS overlay/base values).
- Grafana: 1 GiB PVC.
- Alertmanager: 1 GiB PVC.
- Node Exporter: verified `UP` on both EKS workers during the live test.
- Application scrape targets: Auth 1/1, Catalog 2/2 and Order 1/1 `UP` during the live test.
- Grafana custom dashboard: eight panels for availability, request rate, 4xx/5xx rate, p50/p95 latency, CPU, memory and container restarts.
- Slack: synthetic firing and resolved notifications were both received in `#k8s-alerts`.

Evidence is indexed in [docs/evidence/README.md](docs/evidence/README.md). Synthetic alert delivery verifies the notification path; it does not represent a real node CPU incident.

## Autoscaling

The Catalog Service chart contains an `autoscaling/v2` HPA with:

- minimum replicas: 2
- maximum replicas: 8
- CPU target: 70%
- memory target: 80%

Scale-up and scale-down evidence is recorded in `docs/evidence/catalog-hpa-autoscaling.md`. That evidence explicitly describes a Docker Desktop/KIND test. Do not present it as a measured EKS load test. Other application charts currently use fixed replica counts unless their chart values/templates are extended separately.

## Deployment guide

Follow [docs/deployment-guide.md](docs/deployment-guide.md). Do not run Terraform apply or scale workers up merely to read the documentation.

## Monitoring runbook

See [docs/runbooks/monitoring-runbook.md](docs/runbooks/monitoring-runbook.md) for checks, port-forwards, targets, alerts and common failure diagnosis.

## Cost and pause/resume

See [docs/cost-estimate.md](docs/cost-estimate.md). Scaling the managed node group to zero reduces worker compute charges but does **not** stop EKS control-plane, load balancer, EBS, public IPv4, data transfer or other retained-resource costs.

Current pause setting:

```bash
aws eks describe-nodegroup \
  --cluster-name k8s-capstone-dev \
  --nodegroup-name k8s-capstone-dev-workers \
  --region ap-south-1 \
  --query 'nodegroup.scalingConfig' --output table
```

Resume workers only when needed, after reviewing current cost and capacity:

```bash
aws eks update-nodegroup-config \
  --cluster-name k8s-capstone-dev \
  --nodegroup-name k8s-capstone-dev-workers \
  --scaling-config minSize=2,maxSize=3,desiredSize=2 \
  --region ap-south-1
```

After scaling from zero, refresh kubeconfig and rediscover the current SSM-managed instance ID; do not reuse the old worker instance ID or stale private endpoint IPs.

## Security notes

- Do not commit `.env` files, Kubernetes Secret manifests containing values, credentials, private keys, Terraform state or `*.tfvars` files.
- Grafana admin and Alertmanager Slack credentials are Kubernetes Secrets. They were transferred to the EKS `monitoring` namespace outside Git; keep secret values out of screenshots, logs and commits.
- Use least-privilege IAM and namespace-scoped RBAC. The staging developer role has write permissions within its namespace and should be assigned only to trusted operators.
- Verify security-group ingress/egress and EKS endpoint access CIDRs before a live deployment.

## Final submission status

The core EKS application, GitOps foundation and EKS monitoring path have been live-validated. On 7 December 2026, the EKS node group was verified with desired capacity 2 and both worker Nodes Ready.

GitOps child-Application automated sync and self-healing policy is committed in `4b13854` and verified on EKS: all 11 child Applications were Synced and Healthy with `selfHeal: true` and `prune: false`. The root Application intentionally retains `selfHeal: false`.

The Catalog HPA configuration and live EKS metrics have been verified, but the recorded scale-up/scale-down load test is local Docker Desktop evidence, not an EKS load test. Use the [final submission checklist](docs/evidence/README.md) to verify remaining evidence and the separate Ansible repository before calling the full assignment complete.
