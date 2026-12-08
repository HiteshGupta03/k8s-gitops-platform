# Three-Minute Capstone Demo Script

## 0:00–0:25 — Problem and architecture

"This project modernizes the mBeautyCakes application into four independently deployed workloads: a React/Nginx frontend and Auth, Catalog and Order APIs. Each API owns its own MySQL database. The application is deployed on Amazon EKS and the infrastructure is defined with Terraform."

Show `docs/architecture/architecture.mmd` rendered as a Mermaid diagram.

## 0:25–0:55 — Infrastructure and containers

"Terraform provisions the VPC, EKS cluster, managed node group, IAM access and supporting components. Container images are stored in ECR. Four Helm charts define the application workloads and environment overlays select the ECR image tags and gp3 storage settings."

Show Terraform module tree and the four Helm chart directories. The latest Terraform reconciliation on 8 December 2026 set the EKS worker node group to `minSize=2`, `desiredSize=2` and `maxSize=3`; the final Terraform plan reported no changes. Recheck live capacity and AWS cost before recording. If the cluster is deliberately cost-paused for the recording, explain that clearly and use saved evidence rather than implying the workloads are live.

## 0:55–1:25 — GitOps

"Argo CD follows a separate GitOps repository. A root App-of-Apps Application manages the child service Applications and environment foundations. Staging and production have separate namespaces and RBAC. The Catalog HPA controls replica count, and Argo CD ignores the Deployment replica field so it does not fight the autoscaler."

Show the GitHub repositories and Argo CD Application manifests. All 11 child Applications are configured for automated sync and self-healing (`selfHeal: true`) with pruning disabled (`prune: false`), including Dev, Monitoring, Staging and Production foundation Applications. The root `gitops-config` Application has automated sync but retains `selfHeal: false` and is bootstrap-managed.

Clarify that Staging and Production foundation Applications manage namespaces and namespace-scoped RBAC; they do not provide a production application release approval gate.

## 1:25–2:25 — Monitoring

"The monitoring stack uses Prometheus, Grafana, Alertmanager, kube-state-metrics and Node Exporter. ServiceMonitors scrape Auth, Catalog and Order. The custom dashboard shows service availability, request rate, error rate, p50/p95 latency, CPU, memory and restarts."

Show `docs/evidence/grafana-microservices-health-dashboard.webp` and Prometheus targets. Previously observed target counts were Auth 1/1, Catalog 2/2, Order 1/1 and Node Exporter 2/2. The separate cluster compute overview dashboard was reverified on 8 December 2026: select `k8s-capstone-dev` and show the populated CPU Utilisation and Memory Utilisation tiles plus the namespace-level CPU Usage graph. Metrics change over time, so use current values during the demonstration.

### Live ingress and restricted GitOps projects

Show the public URL `https://app.mbeautycakes.in` and explain
that the internet-facing ALB redirects HTTP to HTTPS. The HTTPS
frontend root returned `200 OK` during the 8 December 2026 check.

In Argo CD, show the nine restricted AppProjects and the 12
Applications reported Synced and Healthy. Explain that the
default project is limited to managing Application and AppProject
objects in the `argocd` namespace.

## 2:25–2:50 — Alerting

"Prometheus evaluates node CPU/memory and application health rules. Alertmanager routes selected alerts to Slack. We tested a synthetic firing alert and its resolved notification; both were received in the #k8s-alerts channel."

Show `docs/evidence/slack-alert-firing-resolved.webp`. Clarify that this was a synthetic alert, not a real node failure.

## 2:50–3:00 — Wrap-up

"The project demonstrates infrastructure as code, Helm packaging, GitOps delivery, namespace RBAC, autoscaling and observability. The Terraform-managed development node group is configured for two minimum and desired workers at the latest verified reconciliation. AWS cost can be reduced by a reviewed Terraform cost-pause configuration after evidence collection."

## Demo preparation checklist

- [ ] Recheck AWS worker capacity, EKS health and actual current spend before recording.
- [ ] Decide whether AWS runtime will remain live or be deliberately cost-paused; explain the actual state transparently.
- [ ] Confirm no credentials, tokens or Slack webhook values are visible.
- [ ] Open the architecture diagram, GitHub repositories, HPA evidence, Grafana evidence and Slack evidence before recording.
- [ ] If the cluster compute overview dashboard is shown, select `k8s-capstone-dev` and recheck the CPU and Memory tiles and CPU Usage graph before recording. Add a fresh screenshot to the evidence directory.
- **Deferred by user:** Recording and video-link publishing are intentionally out of scope until explicitly requested.
