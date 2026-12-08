# mBeautyCakes Platform Architecture

## Overview

mBeautyCakes is deployed as a small microservices application on Amazon EKS. The frontend is a React application built with Vite and served by Nginx. Three Node.js/Express services own their respective data stores: Auth, Catalog and Order.

## Application services and data ownership

| Component | Responsibility | Service port | Database |
|---|---|---:|---|
| Frontend | Customer-facing UI | 80 | None |
| Auth Service | Registration, login and JWT issuance | 5001 | `auth_db` |
| Catalog Service | Cake catalogue, categories and pricing | 5002 | `catalog_db` |
| Order Service | Order creation, management and tracking | 5003 | `orders_db` |

Each API owns its database. The Order Service obtains product information through the Catalog Service API rather than directly querying the Catalog database.

## Request flow

1. A user reaches the application through the AWS Load Balancer Controller-managed Ingress/ALB.
2. The Ingress routes `/` to the frontend and API paths to the relevant ClusterIP service.
3. The frontend calls Auth, Catalog and Order APIs.
4. Auth validates credentials and issues JWTs; protected API requests carry the token.
5. Each service reads/writes only its own MySQL database.

| Path | Destination |
|---|---|
| `/` | Frontend |
| `/api/register`, `/api/login` | Auth Service |
| `/api/cakes` | Catalog Service |
| `/api/orders`, `/api/admin/orders` | Order Service |

## AWS platform

- Region: `ap-south-1`
- EKS cluster: `k8s-capstone-dev`
- VPC: `10.0.0.0/16`
- Managed node group: `k8s-capstone-dev-workers`
- Container registry: Amazon ECR
- Persistent block storage: EBS CSI driver with `gp3` StorageClass
- Infrastructure definition: Terraform modules for IAM and EKS; S3 remote state with locking/versioning configured in the Terraform backend.

As verified on 8 December 2026, the EKS managed node group `k8s-capstone-dev-workers` was configured with `minSize=2`, `desiredSize=2` and `maxSize=3`, and both worker Nodes were `Ready`. The EKS control plane and retained resources may still incur AWS charges. Recheck live capacity before a later demonstration; the architecture diagram describes the intended deployed topology.

## Kubernetes and GitOps

Each application has its own Helm chart. Argo CD Applications in the separate `k8s-gitops-config` repository point to the charts in `k8s-gitops-platform`. The `gitops-config` root Application manages the child Applications and AppProjects. Staging and production foundation Applications create dedicated namespaces and namespace-scoped RBAC.

The Catalog Service HPA is configured for 2–8 replicas using CPU (70%) and memory (80%) utilization targets. Catalog Deployment replica drift is ignored by Argo CD so that the HPA controls the replica count.

## Live EKS ingress and project security

The public frontend is exposed through the AWS Load Balancer
Controller-managed internet-facing ALB at
[https://app.mbeautycakes.in](https://app.mbeautycakes.in).
On 8 December 2026, HTTP-to-HTTPS redirection and an HTTPS
`200 OK` frontend response were verified.

Argo CD uses nine restricted AppProjects. The default project
is limited to Application and AppProject objects in `argocd`.
Development workloads, environment foundations, storage,
monitoring and Grafana dashboards use their respective
source/destination and resource allow-lists. The monitoring
stack has narrowly scoped permissions for its chart resources.

## Observability

The `monitoring` namespace runs kube-prometheus-stack (chart version `94.4.0`): Prometheus, Grafana, Alertmanager, kube-state-metrics and Node Exporter. ServiceMonitors discover Auth, Catalog and Order `/metrics` endpoints. The custom Grafana dashboard has eight panels. Alertmanager routes selected infrastructure/application alerts to Slack, with `send_resolved: true`.

Live validation recorded both worker Node Exporters as `UP`, Auth 1/1, Catalog 2/2 and Order 1/1 scrape targets as `UP`, and both Slack firing and resolved notifications delivered.

## Diagram

See [`architecture.mmd`](architecture.mmd) for the Mermaid component diagram and [`gitops-workflow.mmd`](gitops-workflow.mmd) for deployment flow.
