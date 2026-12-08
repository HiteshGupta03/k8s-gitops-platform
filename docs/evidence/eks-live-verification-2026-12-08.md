# Live EKS Verification — 8 December 2026

This record captures the Kubernetes and public-ingress verification output supplied during the capstone review on 8 December 2026. Runtime values are time-dependent and should be rechecked before a later demonstration.

## Argo CD Applications

All 12 Applications returned `Synced` and `Healthy`:

| Application | Sync | Health |
|---|---|---|
| auth-service | Synced | Healthy |
| catalog-service | Synced | Healthy |
| dev-foundation | Synced | Healthy |
| frontend | Synced | Healthy |
| gitops-config | Synced | Healthy |
| grafana-dashboards | Synced | Healthy |
| monitoring | Synced | Healthy |
| monitoring-foundation | Synced | Healthy |
| order-service | Synced | Healthy |
| production-foundation | Synced | Healthy |
| staging-foundation | Synced | Healthy |
| storage-foundation | Synced | Healthy |

## EKS worker nodes

Both worker Nodes were `Ready`:

| Node | Status | Kubernetes version |
|---|---|---|
| ip-10-0-15-79.ap-south-1.compute.internal | Ready | v1.37.1-eks-9adbfea |
| ip-10-0-18-216.ap-south-1.compute.internal | Ready | v1.37.1-eks-9adbfea |

The EKS managed node group `k8s-capstone-dev-workers` was separately verified `ACTIVE` with `minSize=2`, `desiredSize=2` and `maxSize=3`.

## Application Deployments

| Deployment | Ready | Up-to-date | Available |
|---|---:|---:|---:|
| auth-service | 1/1 | 1 | 1 |
| catalog-service | 2/2 | 2 | 2 |
| frontend | 1/1 | 1 | 1 |
| order-service | 1/1 | 1 | 1 |

All four application Deployments were fully available.

## Database StatefulSets

| StatefulSet | Ready |
|---|---:|
| auth-mysql | 1/1 |
| catalog-mysql | 1/1 |
| orders-mysql | 1/1 |

All three database StatefulSets were ready.

## Application Pods

All eight application/database Pods returned `1/1 Running` and zero restarts:

| Pod | Ready | Status | Restarts |
|---|---:|---|---:|
| auth-mysql-0 | 1/1 | Running | 0 |
| auth-service-86648cfb57-fwkmm | 1/1 | Running | 0 |
| catalog-mysql-0 | 1/1 | Running | 0 |
| catalog-service-567c79df98-jjjw4 | 1/1 | Running | 0 |
| catalog-service-567c79df98-wjklm | 1/1 | Running | 0 |
| frontend-6c4886d678-589c9 | 1/1 | Running | 0 |
| order-service-6f6cff9d7b-bph2d | 1/1 | Running | 0 |
| orders-mysql-0 | 1/1 | Running | 0 |

## Catalog HPA

| Metric / setting | Value |
|---|---:|
| CPU current / target | 11% / 70% |
| Memory current / target | 28% / 80% |
| Minimum replicas | 2 |
| Maximum replicas | 8 |
| Current replicas | 2 |

This confirms the EKS HPA and resource metrics were available at the observation time. The recorded load-driven scale-up/scale-down test remains Docker Desktop/KIND evidence; it was not performed on EKS.

## Ingress and public HTTPS endpoint

| Field | Verified value |
|---|---|
| Ingress | mbeautycakes-frontend |
| Class | alb |
| Host | app.mbeautycakes.in |
| ALB address | k8s-mbeautyc-mbeautyc-ad2f2b1402-2036841530.ap-south-1.elb.amazonaws.com |
| HTTPS URL | https://app.mbeautycakes.in/ |
| HTTPS response | HTTP/1.1 200 OK |
| Response server | nginx/1.31.10 |

The HTTP endpoint redirects to HTTPS. The HTTPS root response served the Nginx frontend HTML.

## ServiceMonitor resources

Eleven ServiceMonitor resources were present.

**Application namespace `mbeautycakes`:**
- auth-service
- catalog-service
- order-service

**Monitoring namespace `monitoring`:**
- monitoring-grafana
- monitoring-kube-prometheus-alertmanager
- monitoring-kube-prometheus-apiserver
- monitoring-kube-prometheus-coredns
- monitoring-kube-prometheus-kubelet
- monitoring-kube-prometheus-operator
- monitoring-kube-prometheus-prometheus
- monitoring-kube-state-metrics

ServiceMonitor presence confirms Kubernetes discovery resources exist; Prometheus target health is validated separately.

## Staging and production RBAC verification — 8 December 2026

Both restricted IAM roles were successfully assumed using AWS STS.
Their EKS access entries mapped the roles to the intended Kubernetes
groups, and the namespace Roles and RoleBindings were present.

| IAM role | Namespace | Allowed actions | Denied actions |
|---|---|---|---|
| `k8s-capstone-staging-developer` | `mbeautycakes-staging` | `get pods`, `list deployments`, `patch deployments`, `create jobs` | `delete deployments`, `get secrets` |
| `k8s-capstone-production-readonly` | `mbeautycakes-production` | `get pods`, `list deployments` | `patch deployments`, `create jobs`, `delete pods`, `get secrets` |

All 12 live `kubectl auth can-i` results matched the expected
permissions: six allowed actions and six correctly denied actions.
The checks used the restricted IAM role sessions and were performed
against their respective namespaces. No Kubernetes resources were
created, modified or deleted during this verification.

## Prometheus Targets and Alert Rules — 8 December 2026

The Prometheus Targets UI showed these endpoints as UP:

| Target | Healthy endpoints |
|---|---:|
| Node Exporter | 2/2 |
| Auth Service | 1/1 |
| Catalog Service | 2/2 |
| Order Service | 1/1 |
| Prometheus | 1/1 |
| Prometheus Config Reloader | 1/1 |
| kube-state-metrics | 1/1 |
| Grafana | 1/1 |

The separate Prometheus checks also confirmed Kubelet scrape targets UP.

The Prometheus HTTP API `/api/v1/rules?type=alert` returned both custom groups with all six rules loaded and `health=ok`:

| Rule group | Alert rule | Health | State |
|---|---|---|---|
| infrastructure-health | NodeHighCPUUsage | ok | inactive |
| infrastructure-health | NodeHighMemoryUsage | ok | inactive |
| infrastructure-health | PrometheusTargetDown | ok | inactive |
| mbeautycakes-application-health | MBeautyCakesPodCrashLooping | ok | inactive |
| mbeautycakes-application-health | MBeautyCakesContainerRestarting | ok | inactive |
| mbeautycakes-application-health | MBeautyCakesDeploymentUnavailable | ok | inactive |

`inactive` means the alert condition was not firing at the observation time; it is not a rule loading error.

See [the monitoring runbook](../runbooks/monitoring-runbook.md) for target/rule queries and troubleshooting steps.

### Prometheus Targets screenshots

The following screenshots preserve the live target-health view captured on 8 December 2026.

![Prometheus Node Exporter, Auth and Catalog targets](prometheus-targets-node-exporter-auth-catalog-2026-12-08.webp)

![Prometheus monitoring component targets](prometheus-targets-monitoring-components-2026-12-08.webp)

![Prometheus Order Service and Grafana targets](prometheus-targets-order-grafana-2026-12-08.webp)

## GitHub Actions CI

The GitHub Actions run for platform commit `2013fa1` completed successfully with all six jobs:
- Auth, Catalog and Order backend test jobs.
- Frontend lint and build.
- Helm lint and template validation.
- Terraform format and validation.

[View the successful workflow run](https://github.com/HiteshGupta03/k8s-gitops-platform/actions/runs/48106843410).

## Recheck before a future demo

Runtime state and utilization can change. Before recording or presenting, recheck:
- EKS node group status and Kubernetes Nodes.
- Argo CD Application sync/health status.
- Application and database Pods.
- HPA metrics and replica count.
- Ingress hostname and HTTPS response.
- Prometheus Targets and Rules pages.

This evidence records the state observed on 8 December 2026; it does not guarantee future availability.
