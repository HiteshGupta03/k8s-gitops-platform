# Evidence Index and Final Submission Checklist

## Latest verification snapshot — 8 December 2026

These results were observed during the project session. They are time-bound; recheck AWS and Kubernetes before a future demonstration.

- **Terraform / EKS capacity:** on 8 December 2026, a reviewed Terraform plan updated only `k8s-capstone-dev-workers` from `minSize=0` to `minSize=2` (0 added, 1 changed, 0 destroyed). Desired capacity remained 2 and maximum remained 3. The subsequent Terraform plan returned **No changes**.
- **EKS node readiness:** both Kubernetes worker Nodes were confirmed `Ready` on 8 December 2026. Recheck before a later live demo.
- **EKS add-ons:** CoreDNS, EBS CSI Driver and Metrics Server were observed `ACTIVE` with no reported health issues during the 8 December inspection before the node-group scaling update.
- **Terraform code/state checks:** S3 backend initialization, remote state resource listing, `terraform fmt -check -recursive` and `terraform validate` succeeded. A refresh-only plan identified the node-group minimum-size drift; the reviewed normal plan proposed only the in-place minimum-size update.
- **Ansible Node Exporter:** on 8 December, dynamic AWS EC2 inventory discovered both EKS workers; Ansible `--check` completed on both workers with `ok=9`, `changed=0`, `failed=0`, `skipped=4`. Normal execution completed with `ok=12`, `changed=0`, `failed=0`, `skipped=1` on each worker. The runtime metrics assertion confirmed Node Exporter is exposing system metrics.
- **Ansible Git commits:** the Node Exporter check-mode fix was committed as `a111e40`; the subsequent scrape-job label alignment fix was committed and pushed as `dfd0cfa`. The local branch and `origin/main` were synchronized after push.
- **Recent CI baseline (8 December 2026):** platform commit `2013fa1` (Prometheus target screenshots) passed all six jobs in GitHub Actions run `48106843410`. GitOps Config commit `97d142d` records AppProject security/deployment status; Ansible commit `4119870` records verified EKS Node Exporter automation.
- **GitOps:** on 8 December 2026, `kubectl get applications -n argocd` showed all 12 listed Applications (root plus 11 child Applications) Synced and Healthy. The monitoring Application used chart `94.4.0` and platform values revision `636953456813a0337887cd2c85cd569997f66071`. Child Application automated sync, `selfHeal: true` and `prune: false` settings were last individually verified on 7 December 2026; the root remains bootstrap-managed with `selfHeal: false`.
- **Catalog HPA:** EKS HPA configuration and live CPU/memory metrics were verified. The recorded scale-up and scale-down load-test sequence is local Docker Desktop/KIND evidence, not an EKS load test.

## Latest live EKS ingress and GitOps security evidence

- **Public frontend:** `https://app.mbeautycakes.in` returned HTTPS
  `200 OK` through the internet-facing ALB on 8 December 2026.
- **GitOps security:** nine restricted AppProjects were present;
  the root and 11 child Applications were observed Synced and Healthy.
  Monitoring returned to Synced/Healthy after the additional chart
  resource permissions in GitOps Config commit `6cd0442`.
- **Monitoring configuration:** platform values commit `6369534`
  enabled the Grafana global cluster selector; the GitOps Config
  project permission correction is commit `6cd0442`.
- **Grafana cluster dashboard:** CPU and Memory tiles and the
  namespace-level CPU Usage graph displayed live EKS data after
  selecting `k8s-capstone-dev`. Screenshot:
  `grafana-cluster-compute-dashboard-2026-12-08.png`.
- **Prometheus:** the Node Exporter targets were `2/2 UP`;
  kube-state-metrics and Kubelet targets were UP, and the
  infrastructure/application rule groups were loaded.
- **Catalog HPA:** two replicas were running with CPU 12%/70%
  and memory 27%/80% at the live verification point. HPA settings
  are 2–8 replicas. The load test remains local Kubernetes evidence.

## Existing evidence

| Evidence | File | What it demonstrates | Scope/qualification |
|---|---|---|---|
| Catalog HPA | `catalog-hpa-autoscaling.md` | HPA 2–8, CPU 70%, memory 80%, scale-up and scale-down | The recorded load test is explicitly Docker Desktop/local Kubernetes evidence |
| Grafana dashboard | `grafana-microservices-health-dashboard.webp` | Eight custom microservices health panels | Capture was taken during EKS monitoring validation |
| Cluster compute dashboard | `grafana-cluster-compute-dashboard-2026-12-08.png` | CPU and Memory utilisation tiles, namespace-level CPU Usage graph and CPU Quota table | Captured on 8 December 2026 from EKS cluster `k8s-capstone-dev`; values are time-dependent |
| Slack alerts | `slack-alert-firing-resolved.webp` | Synthetic firing and resolved messages | Confirms Alertmanager-to-Slack path; not a real infrastructure incident |
| Prometheus Targets — Node Exporter/Auth/Catalog | `prometheus-targets-node-exporter-auth-catalog-2026-12-08.webp` | Node Exporter 2/2, Auth 1/1 and Catalog 2/2 UP | EKS Prometheus Targets screenshot, 8 December 2026 |
| Prometheus Targets — monitoring components | `prometheus-targets-monitoring-components-2026-12-08.webp` | Prometheus, Config Reloader and kube-state-metrics UP | EKS Prometheus Targets screenshot, 8 December 2026 |
| Prometheus Targets — Order/Grafana | `prometheus-targets-order-grafana-2026-12-08.webp` | Order Service 1/1 and Grafana 1/1 UP | EKS Prometheus Targets screenshot, 8 December 2026 |
| Final EKS health | `eks-live-verification-2026-12-08.md` | Argo CD, Nodes, Deployments, StatefulSets, Pods, HPA, Ingress and ServiceMonitors | Live command output observed on 8 December 2026; recheck before a future demo |
| Staging/production RBAC | `eks-live-verification-2026-12-08.md` | Both IAM roles assumed; 12 namespace-scoped allow/deny checks matched expectations | Live EKS verification on 8 December 2026 |

## Known dashboard follow-up

The custom MBeautyCakes microservices health dashboard displayed its service and application metrics during EKS validation. The separate Kubernetes cluster compute overview dashboard issue was resolved and reverified on 8 December 2026: CPU Utilisation and Memory Utilisation summary tiles displayed data, and the CPU Usage graph showed namespace-level time series. The updated screenshot is saved as `grafana-cluster-compute-dashboard-2026-12-08.png` in this evidence directory.

## Recommended additional evidence

- [ ] Capture the final Terraform apply summary and a final `terraform plan` showing **No changes**, without exposing secrets or unnecessary account-sensitive output.
- [x] Capture EKS worker Nodes `Ready` and node-group `ACTIVE` in [eks-live-verification-2026-12-08.md](eks-live-verification-2026-12-08.md).
- [x] Argo CD Applications: all 12 Synced/Healthy, recorded in [eks-live-verification-2026-12-08.md](eks-live-verification-2026-12-08.md).
- [x] Prometheus Targets UI verified: Node Exporter 2/2, Auth 1/1, Catalog 2/2, Order 1/1 and monitoring targets UP; results recorded in [EKS live verification](eks-live-verification-2026-12-08.md).
- [x] Prometheus API confirmed both custom rule groups and all six alert rules loaded with `health=ok`; results recorded in [EKS live verification](eks-live-verification-2026-12-08.md).
- [x] Staging and production namespace RBAC verified using assumed IAM roles and 12 `kubectl auth can-i` allow/deny checks; results recorded in [EKS live verification](eks-live-verification-2026-12-08.md).
- [x] GitHub commit history for Terraform, Helm overlays, GitOps and monitoring changes is recorded in the repository history and documentation; include Ansible commit `a111e40`.
- [ ] If workers are later paused, capture the node-group desired capacity zero and verify EC2 instances actually terminate.
- [ ] Capture AWS Cost Explorer actual charges separately from the estimated cost model.

## Final submission checklist

### Infrastructure
- [x] Terraform format and validate succeed.
- [x] S3 remote state is accessible; Dev resource inventory was listed.
- [x] Reviewed Terraform apply updated only the node-group minimum size; final plan reported no changes.
- [x] S3 state bucket versioning and SSE-S3 AES256 encryption were verified on 8 December 2026.
- [x] EKS access entries and IAM role trust principals were inspected; staging and production IAM roles were assumed successfully and namespace-scoped RBAC permissions were verified.

### Application and Helm
- [x] Four application Helm charts passed lint and render validation.
- [x] EKS overlays were checked for the intended ECR image tags and gp3 PVCs.
- [x] All four application images were confirmed present in ECR.
- [x] Application probes and resource requests/limits were reviewed.
- [x] Catalog HPA settings and live EKS metrics verified; keep the local load-test scope explicit.

### GitOps and security
- [x] Root App-of-Apps path (`argocd`) and branch (`main`) match the GitOps repository.
- [x] All 11 child Applications have automated sync and self-healing enabled with pruning disabled (`selfHeal: true`, `prune: false`); all 11 were verified Synced and Healthy on EKS on 7 December 2026 at root revision `4b13854608c1ce18674d74b2b1c314b405379bd1`.
- [ ] Implement and test a separate production application release approval gate before production workloads are introduced. Staging/Production foundation Applications currently auto-sync namespaces and namespace-scoped RBAC; they do not provide this gate.
- [x] All nine AppProjects use restricted source/destination and resource permissions; live EKS permissions were inspected on 8 December 2026.
- [x] No credentials, Terraform state or local tfvars were added in the reviewed Git commits; keep checking every final diff.

### Ansible
- [x] Dynamic AWS EC2 inventory discovered both EKS workers through SSM.
- [x] Node Exporter playbook syntax check passed.
- [x] Node Exporter check-mode and normal execution passed on both EKS workers on 8 December 2026.
- [x] Ansible check-mode fix committed and pushed as `a111e40`.
- [ ] Review/fix non-blocking Ansible fact-injection and Cryptography DSA deprecation warnings when time permits.

### Observability
- [x] Prometheus, Grafana and Alertmanager were deployed and healthy during EKS validation.
- [x] Auth, Catalog and Order ServiceMonitors were discovered during monitoring validation.
- [x] Node Exporter metrics verified on both worker nodes through Ansible.
- [x] Eight-panel microservices health dashboard was displayed with metrics.
- [x] Fix the cluster compute overview CPU and Memory tiles and CPU Usage graph; live dashboard data was verified on 8 December 2026, and the screenshot `grafana-cluster-compute-dashboard-2026-12-08.png` is saved in this directory.
- [x] Slack firing and resolved messages delivered for a synthetic test alert.

### Documentation and presentation
- [x] Review the quantified AWS cost model against AWS Cost Explorer. The 8 December account-level snapshot is documented in `docs/cost-estimate.md`; it includes credits and is not project-specific.
- [x] Refresh README and deployment/runtime statements against the 8 December 2026 EKS, ArgoCD and monitoring verification.
- [x] Architecture (`architecture.mmd`) and GitOps workflow (`gitops-workflow.mmd`) diagrams both rendered successfully in Mermaid Live Editor on 8 December 2026.
- **Deferred by user:** Demo recording and shareable URL are intentionally out of scope until explicitly requested.
- [ ] Review final Git status after the current documentation edits, then commit and push only the intended files.

## Important scope note

The separate `k8s-ansible-config` repository contains AWS EC2 dynamic inventory, SSM connection configuration, node setup, Node Exporter, Prometheus configuration and Alertmanager configuration playbooks/roles. Node Exporter syntax, check-mode and normal execution were verified on both current EKS workers on 8 December 2026. Other playbooks should be described only to the extent that their own execution evidence supports them.
