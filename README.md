# Kubernetes GitOps Platform — mBeautyCakes

A DevOps capstone implementing a containerized mBeautyCakes application on Amazon EKS with Terraform, Helm, Argo CD and Prometheus/Grafana monitoring.

> **Runtime status (8 December 2026):** Terraform successfully updated the EKS managed node group `k8s-capstone-dev-workers` to `minSize=2`, `desiredSize=2` and `maxSize=3`. The apply changed one resource in place (0 added, 1 changed, 0 destroyed), and the final Terraform plan returned **No changes**. Both Kubernetes worker Nodes were confirmed `Ready` on 8 December 2026; recheck live readiness before a later demonstration. The EKS control plane and retained AWS resources continue to incur charges. See [the quantified cost model](docs/cost-estimate.md).

## Project at a glance

- Four application workloads: React/Nginx frontend, Auth API, Catalog API and Order API.
- Separate MySQL databases for Auth, Catalog and Orders.
- AWS infrastructure provisioned with Terraform, including VPC integration, EKS, managed node group, IAM roles/access entries and S3 remote state.
- Images stored in Amazon ECR and deployed with four Helm charts.
- Argo CD App-of-Apps configuration maintained in a separate GitOps repository.
- Staging and production namespaces with namespace-scoped RBAC foundations.
- kube-prometheus-stack with Prometheus, Grafana, Alertmanager, kube-state-metrics and Node Exporter.
- ServiceMonitor integration for Auth, Catalog and Order services.
- Catalog HPA configured for 2–8 replicas with CPU and memory targets.
- Slack firing and resolved notification delivery verified with a synthetic test alert.
- Ansible playbooks for worker setup, Node Exporter, Prometheus target configuration and Alertmanager values; Node Exporter check-mode and normal execution were verified on both EKS workers on 8 December 2026.

## Related repositories

| Repository | Purpose |
|---|---|
| [k8s-gitops-platform](https://github.com/HiteshGupta03/k8s-gitops-platform) | Application source, Dockerfiles, Helm charts, Terraform and platform documentation |
| [k8s-gitops-config](https://github.com/HiteshGupta03/k8s-gitops-config) | Argo CD Applications/AppProjects, namespaces and environment RBAC |
| [k8s-ansible-config](https://github.com/HiteshGupta03/k8s-ansible-config) | AWS EC2 dynamic inventory and SSM-based Ansible automation for node setup, Node Exporter, Prometheus configuration and Alertmanager configuration. Node Exporter check-mode and normal execution passed on both EKS workers; relevant commits: check-mode fix `a111e40` and scrape-job label alignment fix `dfd0cfa`. |

## Architecture

See [implemented platform architecture](docs/architecture/microservices-architecture.md), [architecture diagram](docs/architecture/architecture.mmd) and [GitOps workflow](docs/architecture/gitops-workflow.mmd).

## Repository structure

~~~text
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
~~~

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

On 8 December 2026, `kubectl get applications -n argocd` showed all 12 listed Applications (the root Application and 11 child Applications) Synced and Healthy. The monitoring Application used chart version `94.4.0` and values revision `636953456813a0337887cd2c85cd569997f66071`. Child-Application automated sync, self-healing and pruning settings were last individually verified on 7 December 2026.

### AppProject security posture

On 8 December 2026, the GitOps repository deployed nine restricted
Argo CD AppProjects. The default project is limited to managing
Applications and AppProjects inside `argocd`; it no longer has
wildcard source, destination or cluster-resource permissions.

The Dev, Staging, Production, storage, monitoring-foundation,
monitoring-stack, Grafana-dashboard and Dev-foundation projects
use dedicated source/destination and resource allow-lists.
The five previously default-project child Applications were
moved to dedicated projects. All 12 listed Applications were
observed Synced and Healthy after the security rollout.

Relevant GitOps commits: `b5cdfcf` (project restrictions) and
`6cd0442` (additional exact monitoring chart resource permissions).

## Monitoring implementation and evidence

The EKS monitoring release uses `kube-prometheus-stack` chart version `94.4.0`. EKS-specific overrides use `gp3` PVCs and select ServiceMonitors labelled `release: monitoring`.

- Prometheus: 3 GiB PVC, 3-day retention (configured in the EKS overlay/base values).
- Grafana: 1 GiB PVC.
- Alertmanager: 1 GiB PVC.
- Node Exporter: Ansible normal execution verified metrics on both EKS workers on 8 December 2026.
- Application scrape targets: Auth 1/1, Catalog 2/2 and Order 1/1 `UP` during the prior live monitoring test.
- Grafana custom dashboard: eight panels for availability, request rate, 4xx/5xx rate, p50/p95 latency, CPU, memory and container restarts.
- Slack: synthetic firing and resolved notifications were both received in `#k8s-alerts`.

Evidence is indexed in [docs/evidence/README.md](docs/evidence/README.md). On 8 December 2026, the separate Kubernetes cluster compute dashboard was rechecked: the cluster selector populated, CPU and Memory utilisation tiles displayed data, and the CPU Usage graph displayed namespace-level time series after the Kube State Metrics and Kubelet cluster-label fixes. The updated dashboard screenshot is saved as `docs/evidence/grafana-cluster-compute-dashboard-2026-12-08.png`. Synthetic alert delivery verifies the notification path; it does not represent a real node CPU incident.

## Live EKS ingress verification

On 8 December 2026, the public application hostname
[app.mbeautycakes.in](https://app.mbeautycakes.in) resolved to the
internet-facing AWS ALB. HTTP redirected to HTTPS and the HTTPS
root endpoint returned `200 OK`, serving the Nginx frontend HTML.

The Catalog HPA was verified on EKS with two current replicas,
minimum two and maximum eight. At the verification point,
CPU was 12% against a 70% target and memory was 27% against
an 80% target. This confirms live HPA metrics and configuration;
the recorded scale-up/load test remains local Kubernetes evidence.

## Autoscaling

The Catalog Service chart contains an `autoscaling/v2` HPA with:

- minimum replicas: 2
- maximum replicas: 8
- CPU target: 70%
- memory target: 80%

Scale-up and scale-down evidence is recorded in `docs/evidence/catalog-hpa-autoscaling.md`. That evidence explicitly describes a Docker Desktop/KIND test. Do not present it as a measured EKS load test. Other application charts currently use fixed replica counts unless their chart values/templates are extended separately.

## Deployment guide

Follow [docs/deployment-guide.md](docs/deployment-guide.md). The current Terraform-managed worker intent is two minimum and desired workers; recheck AWS capacity and cost before a live deployment.

## Monitoring runbook

See [docs/runbooks/monitoring-runbook.md](docs/runbooks/monitoring-runbook.md) for checks, port-forwards, targets, alerts and common failure diagnosis.

## Cost and pause/resume

See [docs/cost-estimate.md](docs/cost-estimate.md) for an indicative Mumbai-region monthly model. The current baseline estimate is approximately **US$262.71/month** for two continuously running workers under the stated low-traffic and storage assumptions. It is not an invoice; validate actual charges in AWS Cost Explorer.

The current worker capacity is two minimum and desired workers, maximum three. Verify it with:

~~~bash
aws eks describe-nodegroup --cluster-name k8s-capstone-dev --nodegroup-name k8s-capstone-dev-workers --region ap-south-1 --query 'nodegroup.scalingConfig' --output table
~~~

For a durable cost pause, update both `node_min_size` and `node_desired_size` to zero in the local ignored `terraform.tfvars`, review a Terraform plan, and apply only the saved reviewed plan. Restore both values to two and repeat the reviewed plan/apply process before a live demo. A direct AWS CLI change without matching Terraform inputs creates drift. Scaling workers to zero does not stop EKS control-plane, ALB, public IPv4, persistent EBS or other retained-resource charges.

## Security notes

- Do not commit `.env` files, Kubernetes Secret manifests containing values, credentials, private keys, Terraform state or `*.tfvars` files.
- Grafana admin and Alertmanager Slack credentials are Kubernetes Secrets. They were transferred to the EKS `monitoring` namespace outside Git; keep secret values out of screenshots, logs and commits.
- Use least-privilege IAM and namespace-scoped RBAC. The staging developer role has write permissions within its namespace and should be assigned only to trusted operators.
- Verify security-group ingress/egress and EKS endpoint access CIDRs before a live deployment.

## Final submission status

The core EKS application, GitOps foundation and EKS monitoring path have been live-validated. Terraform formatting and validation passed, the S3 remote state was read successfully, and on 8 December 2026 a reviewed Terraform apply updated only the managed node group's minimum capacity. The final plan reported **No changes**.

The Ansible Node Exporter check-mode fix was committed as `a111e40`; the subsequent Node Exporter scrape-job label fix was committed and pushed as `dfd0cfa`. The corresponding GitOps ScrapeConfig fix is commit `5d424fe`. The platform Helm overlay fixes for Kube State Metrics and Kubelet cAdvisor cluster labels were committed as `3cd5843` and `dede567`. On 8 December 2026, all 12 listed ArgoCD Applications were Synced and Healthy. The Catalog HPA configuration and live EKS metrics have been verified, but the recorded scale-up/scale-down load test is local Docker Desktop evidence, not an EKS load test.

## 🎥 Project Demonstration

A complete walkthrough of the Kubernetes GitOps Platform,
including AWS EKS, ArgoCD, monitoring, Ansible automation,
and GitHub Actions CI.

**Demo Video:** [Watch on YouTube](https://youtu.be/t5vZW-9c1oM)

The cluster compute dashboard CPU and Memory tiles and CPU Usage graph were verified with live data on 8 December 2026. The account-level Cost Explorer snapshot and its credits are documented in [docs/cost-estimate.md](docs/cost-estimate.md); those amounts are not attributable solely to this capstone. Remaining work is the final evidence capture and requirements audit, including the documented production release-approval gap. Demo recording/link is intentionally deferred until explicitly requested. Use the [final submission checklist](docs/evidence/README.md) before calling the complete assignment finished.
