# Evidence Index and Final Submission Checklist

## Latest verification snapshot — 8 December 2026

These results were observed during the project session. They are time-bound; recheck AWS and Kubernetes before a future demonstration.

- **Terraform / EKS capacity:** on 8 December 2026, a reviewed Terraform plan updated only `k8s-capstone-dev-workers` from `minSize=0` to `minSize=2` (0 added, 1 changed, 0 destroyed). Desired capacity remained 2 and maximum remained 3. The subsequent Terraform plan returned **No changes**.
- **EKS node readiness:** both Kubernetes worker Nodes were last confirmed `Ready` on 7 December 2026. Recheck before a live demo.
- **EKS add-ons:** CoreDNS, EBS CSI Driver and Metrics Server were observed `ACTIVE` with no reported health issues during the 8 December inspection before the node-group scaling update.
- **Terraform code/state checks:** S3 backend initialization, remote state resource listing, `terraform fmt -check -recursive` and `terraform validate` succeeded. A refresh-only plan identified the node-group minimum-size drift; the reviewed normal plan proposed only the in-place minimum-size update.
- **Ansible Node Exporter:** on 8 December, dynamic AWS EC2 inventory discovered both EKS workers; Ansible `--check` completed on both workers with `ok=9`, `changed=0`, `failed=0`, `skipped=4`. Normal execution completed with `ok=12`, `changed=0`, `failed=0`, `skipped=1` on each worker. The runtime metrics assertion confirmed Node Exporter is exposing system metrics.
- **Ansible Git commit:** the check-mode fix was committed and pushed to `k8s-ansible-config` as `a111e40` (`Fix Node Exporter verification in Ansible check mode`). The local branch and `origin/main` were synchronized after push.
- **Git repository snapshot:** At the last recorded status check, `k8s-gitops-platform` and `k8s-gitops-config` were clean and synchronized; `k8s-ansible-config` was clean and synchronized after commit `a111e40`. The documentation refresh changes in `k8s-gitops-platform` are currently local and uncommitted.
- **GitOps:** root revision `4b13854608c1ce18674d74b2b1c314b405379bd1` and all 11 child Applications were last verified Synced and Healthy on 7 December 2026. All child Applications had automated sync, `selfHeal: true` and `prune: false`; root remains bootstrap-managed with `selfHeal: false`.
- **Catalog HPA:** EKS HPA configuration and live CPU/memory metrics were verified. The recorded scale-up and scale-down load-test sequence is local Docker Desktop/KIND evidence, not an EKS load test.

## Existing evidence

| Evidence | File | What it demonstrates | Scope/qualification |
|---|---|---|---|
| Catalog HPA | `catalog-hpa-autoscaling.md` | HPA 2–8, CPU 70%, memory 80%, scale-up and scale-down | The recorded load test is explicitly Docker Desktop/local Kubernetes evidence |
| Grafana dashboard | `grafana-microservices-health-dashboard.webp` | Eight custom microservices health panels | Capture was taken during EKS monitoring validation |
| Slack alerts | `slack-alert-firing-resolved.webp` | Synthetic firing and resolved messages | Confirms Alertmanager-to-Slack path; not a real infrastructure incident |

## Known dashboard follow-up

The custom MBeautyCakes microservices health dashboard displayed its service and application metrics during EKS validation. The separate cluster compute overview dashboard still had two summary tiles — CPU Utilisation and Memory Utilisation — showing **No data** in the last reviewed screenshots. Investigate/fix those two queries and capture updated evidence before marking the dashboard cleanup complete.

## Recommended additional evidence

- [ ] Capture the final Terraform apply summary and a final `terraform plan` showing **No changes**, without exposing secrets or unnecessary account-sensitive output.
- [ ] Capture EKS worker Nodes `Ready` and node-group `ACTIVE` during final evidence collection.
- [ ] Argo CD Applications: Synced/Healthy status.
- [ ] Prometheus targets page showing application and Node Exporter targets UP.
- [ ] Prometheus Rules page showing custom node/application rules loaded.
- [ ] Staging and production namespace RBAC evidence (`kubectl auth can-i` tests with assumed roles).
- [ ] GitHub commit history for Terraform, Helm overlays, GitOps and monitoring changes; include Ansible commit `a111e40`.
- [ ] If workers are later paused, capture the node-group desired capacity zero and verify EC2 instances actually terminate.
- [ ] Capture AWS Cost Explorer actual charges separately from the estimated cost model.

## Final submission checklist

### Infrastructure
- [x] Terraform format and validate succeed.
- [x] S3 remote state is accessible; Dev resource inventory was listed.
- [x] Reviewed Terraform apply updated only the node-group minimum size; final plan reported no changes.
- [ ] Confirm/document S3 state bucket versioning and encryption settings.
- [x] EKS access entries and IAM role trust principals were inspected.

### Application and Helm
- [ ] Four Helm charts lint and render successfully from the final commit.
- [ ] EKS overlays point to the intended ECR image tags and gp3 PVCs.
- [ ] All application images exist in ECR.
- [ ] Liveness/readiness/startup probes and resource requests/limits reviewed.
- [x] Catalog HPA settings and live EKS metrics verified; keep the local load-test scope explicit.

### GitOps and security
- [ ] Root App-of-Apps path and branch match the GitOps repository.
- [x] All 11 child Applications have automated sync and self-healing enabled with pruning disabled (`selfHeal: true`, `prune: false`); all 11 were verified Synced and Healthy on EKS on 7 December 2026 at root revision `4b13854608c1ce18674d74b2b1c314b405379bd1`.
- [ ] Implement and test a separate production application release approval gate before production workloads are introduced. Staging/Production foundation Applications currently auto-sync namespaces and namespace-scoped RBAC; they do not provide this gate.
- [ ] AppProjects restrict source repositories and destinations.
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
- [ ] Fix the two cluster compute overview summary tiles that previously showed No data.
- [x] Slack firing and resolved messages delivered for a synthetic test alert.

### Documentation and presentation
- [ ] Review the quantified AWS cost model against AWS Cost Explorer; estimates are not invoice amounts.
- [ ] Confirm deployment guide and README match the latest runtime state.
- [ ] Architecture and GitOps diagrams render.
- **Deferred by user:** Demo recording and shareable URL are intentionally out of scope until explicitly requested.
- [ ] Final Git status reviewed; only intended files committed across all three repositories.

## Important scope note

The separate `k8s-ansible-config` repository contains AWS EC2 dynamic inventory, SSM connection configuration, node setup, Node Exporter, Prometheus configuration and Alertmanager configuration playbooks/roles. Node Exporter syntax, check-mode and normal execution were verified on both current EKS workers on 8 December 2026. Other playbooks should be described only to the extent that their own execution evidence supports them.
