# Three-Minute Capstone Demo Script

## 0:00–0:25 — Problem and architecture

"This project modernizes the mBeautyCakes application into four independently deployed workloads: a React/Nginx frontend and Auth, Catalog and Order APIs. Each API owns its own MySQL database. The application is deployed on Amazon EKS and the infrastructure is defined with Terraform."

Show `docs/architecture/architecture.mmd` rendered as a Mermaid diagram.

## 0:25–0:55 — Infrastructure and containers

"Terraform provisions the VPC, EKS cluster, managed node group, IAM access and supporting components. Container images are stored in ECR. Four Helm charts define the application workloads and environment overlays select the ECR image tags and gp3 storage settings."

Show Terraform module tree and the four Helm chart directories. Mention that the runtime node group is currently at zero to control AWS costs.

## 0:55–1:25 — GitOps

"Argo CD follows a separate GitOps repository. A root App-of-Apps Application manages the child service Applications and environment foundations. Staging and production have separate namespaces and RBAC. The Catalog HPA controls replica count, and Argo CD ignores the Deployment replica field so it does not fight the autoscaler."

Show the GitHub repositories and Argo CD Application manifests. All 11 child Applications are configured for automated sync and self-healing (`selfHeal: true`) with pruning disabled (`prune: false`), including Dev, Monitoring, Staging and Production foundation Applications. The root `gitops-config` Application has automated sync but retains `selfHeal: false` and is bootstrap-managed.

Clarify that Staging and Production foundation Applications manage namespaces and namespace-scoped RBAC; they do not provide a production application release approval gate.

The latest verified EKS state on 7 December 2026 was an ACTIVE worker node group with desired capacity 2 and both Kubernetes worker Nodes Ready. Recheck AWS capacity before the actual demo because runtime state can change.

## 1:25–2:25 — Monitoring

"The monitoring stack uses Prometheus, Grafana, Alertmanager, kube-state-metrics and Node Exporter. ServiceMonitors scrape Auth, Catalog and Order. The custom dashboard shows service availability, request rate, error rate, p50/p95 latency, CPU, memory and restarts."

Show `docs/evidence/grafana-microservices-health-dashboard.webp` and Prometheus targets. Previously observed target counts were Auth 1/1, Catalog 2/2, Order 1/1 and Node Exporter 2/2.

## 2:25–2:50 — Alerting

"Prometheus evaluates node CPU/memory and application health rules. Alertmanager routes selected alerts to Slack. We tested a synthetic firing alert and its resolved notification; both were received in the #k8s-alerts channel."

Show `docs/evidence/slack-alert-firing-resolved.webp`. Clarify that this was a synthetic alert, not a real node failure.

## 2:50–3:00 — Wrap-up

"The project demonstrates infrastructure as code, Helm packaging, GitOps delivery, namespace RBAC, autoscaling and observability. The AWS node group is paused to control costs; the source and configuration remain in GitHub."

## Demo preparation checklist

- [ ] Decide whether AWS runtime will be restored for the demo; check costs first.
- [ ] If runtime is paused, use saved screenshots and explain the pause transparently.
- [ ] Confirm no credentials, tokens or Slack webhook values are visible.
- [ ] Open the architecture diagram, GitHub repositories, HPA evidence, Grafana evidence and Slack evidence before recording.
- [ ] Record a single short run-through and check audio/readability.
