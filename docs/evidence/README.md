# Evidence Index and Final Submission Checklist

## Existing evidence

| Evidence | File | What it demonstrates | Scope/qualification |
|---|---|---|---|
| Catalog HPA | `catalog-hpa-autoscaling.md` | HPA 2–8, CPU 70%, memory 80%, scale-up and scale-down | The recorded load test is explicitly Docker Desktop/local Kubernetes evidence |
| Grafana dashboard | `grafana-microservices-health-dashboard.webp` | Eight custom microservices health panels | Capture was taken during EKS monitoring validation |
| Slack alerts | `slack-alert-firing-resolved.webp` | Synthetic firing and resolved messages | Confirms Alertmanager-to-Slack path; not a real infrastructure incident |

## Recommended additional evidence

- [ ] Terraform plan/apply summary without secrets or account-sensitive output.
- [ ] EKS nodes Ready screenshot (only if runtime is restored for a demo).
- [ ] Argo CD Applications: Synced/Healthy status.
- [ ] Prometheus targets page showing application and Node Exporter targets UP.
- [ ] Prometheus Rules page showing custom node/application rules loaded.
- [ ] Staging and production namespace RBAC evidence (`kubectl auth can-i` tests with assumed roles).
- [ ] GitHub commit history for Terraform, Helm overlays, GitOps and monitoring changes.
- [ ] AWS cost-pause verification showing managed node group desired size zero.

## Final submission checklist

### Infrastructure
- [ ] Terraform format and validate succeed.
- [ ] Review a fresh Terraform plan; no unexpected destroy/replacement.
- [ ] S3 remote state, encryption, versioning and locking are documented.
- [ ] EKS access entries and IAM role trust are documented.

### Application and Helm
- [ ] Four Helm charts lint and render successfully.
- [ ] EKS overlays point to the intended ECR image tags and gp3 PVCs.
- [ ] All application images exist in ECR.
- [ ] Liveness/readiness/startup probes and resource requests/limits reviewed.
- [ ] Catalog HPA settings and local load-test evidence correctly scoped.

### GitOps and security
- [ ] Root App-of-Apps path and branch match the GitOps repository.
- [x] Development Applications have auto-sync and self-healing enabled with pruning disabled (GitOps commit 92b7f37); live reconciliation awaits worker restoration.
- [ ] Staging/production remain protected by intended manual approval/sync process.
- [ ] AppProjects restrict source repositories and destinations.
- [ ] No credentials, Terraform state, local tfvars or rendered secret values committed.

### Observability
- [ ] Prometheus, Grafana and Alertmanager deployed and healthy when workers are running.
- [ ] Auth, Catalog and Order ServiceMonitors discovered.
- [ ] Node Exporter runs on each worker node.
- [ ] Eight-panel dashboard loads and displays metrics.
- [ ] Node/application alert groups load.
- [ ] Slack firing and resolved messages delivered.

### Documentation and presentation
- [ ] Root README describes implemented state, not future plans.
- [ ] Architecture and GitOps diagrams render.
- [ ] Deployment guide, monitoring runbook and cost model reviewed.
- [ ] Three-minute demo recorded or demo script prepared.
- [ ] Final Git status reviewed; only intended files committed.

## Important scope note

The separate `k8s-ansible-config` repository has its own completion status. Do not represent Ansible node hardening, Node Exporter installation by Ansible, dynamic inventory or Alertmanager configuration roles as complete unless that repository contains tested roles/playbooks and corresponding evidence.
