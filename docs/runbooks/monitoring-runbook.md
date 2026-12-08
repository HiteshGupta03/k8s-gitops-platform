# Monitoring Runbook

## Components

The `monitoring` namespace runs kube-prometheus-stack chart `94.4.0`:

- Prometheus: metrics collection and rule evaluation.
- Grafana: dashboards.
- Alertmanager: alert grouping/routing and Slack delivery.
- Node Exporter: node OS metrics (DaemonSet, one pod per worker).
- kube-state-metrics: Kubernetes object state metrics.
- Prometheus Operator: manages Prometheus/Alertmanager custom resources.

## Port-forward access

Run each command in its own PowerShell terminal and keep the terminal open:

```powershell
kubectl --context capstone-eks port-forward -n monitoring svc/monitoring-kube-prometheus-prometheus 9090:9090
kubectl --context capstone-eks port-forward -n monitoring svc/monitoring-grafana 3000:80
kubectl --context capstone-eks port-forward -n monitoring svc/monitoring-kube-prometheus-alertmanager 19093:9093
```

URLs:

- Prometheus targets: `http://localhost:9090/targets`
- Prometheus rules: `http://localhost:9090/rules`
- Prometheus alerts: `http://localhost:9090/alerts`
- Grafana: `http://localhost:3000`
- Alertmanager: `http://localhost:19093`

Grafana credentials are stored in Kubernetes Secret `monitoring-grafana-admin`. Do not print or share the password. The Slack webhook is stored in `alertmanager-slack`; never expose its value.

## Quick health checks

```powershell
kubectl --context capstone-eks get pods -n monitoring
kubectl --context capstone-eks get pvc -n monitoring
kubectl --context capstone-eks get servicemonitors -n mbeautycakes
kubectl --context capstone-eks get pods -n mbeautycakes
```

Expected scrape endpoints during the live deployment:

- Auth: 1 target.
- Catalog: 2 targets (two replicas).
- Order: 1 target.
- Node Exporter: one target for each worker node.

These are the previously observed live-validation counts; actual counts change with replica count and node capacity.

## Dashboard panels

`MbeautyCakes – Microservices Health` contains eight panels:

1. Service availability (`up`).
2. HTTP request rate.
3. HTTP 4xx/5xx error rate.
4. HTTP latency p50.
5. HTTP latency p95.
6. CPU usage by service.
7. Memory working set by service.
8. Container restarts during the last hour.

Request rate includes Kubernetes probe traffic according to the dashboard description. Do not interpret all requests as customer traffic without filtering probes.

## Custom alert rules

The monitoring values define infrastructure alerts:

- `NodeHighCPUUsage`: node CPU >85% for 5 minutes.
- `NodeHighMemoryUsage`: node memory >85% for 5 minutes.
- `PrometheusTargetDown`: target down for 2 minutes.

Application rules also cover CrashLoopBackOff, repeated restarts and unavailable replicas in the `mbeautycakes` namespace. Check the live Prometheus `/rules` page for the currently loaded rule groups.

## Slack notification validation

Alertmanager routes selected alert names to `slack-notifications`, channel `#k8s-alerts`, with `send_resolved: true`. A synthetic `NodeHighCPUUsage` alert was previously accepted by Alertmanager and both firing and resolved messages were observed in Slack. This validates the notification path; it does not simulate real node CPU utilization.

When performing a future test, use a clearly synthetic instance label (for example `manual-slack-test`) and a short expiry. Confirm the alert appears in Alertmanager `/api/v2/alerts`, then verify both Slack firing and resolved notifications. Do not send a real production alert or reveal webhook credentials.

## Troubleshooting

| Symptom | Checks |
|---|---|
| Prometheus target DOWN | Check ServiceMonitor labels (`release: monitoring`), service selector/labels, named service port, `/metrics` path and pod readiness. |
| No ServiceMonitor CRD | Confirm kube-prometheus-stack/Prometheus Operator deployment completed before syncing application ServiceMonitors. |
| PVC Pending | Check `gp3` StorageClass, EBS CSI controller/node plugin and PVC events. |
| Grafana dashboard missing | Check ConfigMap label `grafana_dashboard: "1"`, Grafana sidecar dashboard search namespace and dashboard ConfigMap. |
| Slack alert not delivered | Check Prometheus rule state, Alertmanager `/api/v2/alerts`, receiver route matcher, Slack secret key `slack-webhook-url`, Alertmanager logs and Slack channel. Never print the Secret. |
| Port-forward connection refused | Confirm the relevant pod/service is running, restart the port-forward in a separate terminal, and verify local port availability. |
| kubectl TLS timeout through SSM | Check current SSM target, remote EKS DNS and port 443 from the target, then verify local forwarding and kubeconfig TLS server name. Do not disable TLS verification. |

## Cluster compute overview dashboard

The kube-prometheus-stack `Kubernetes / Compute Resources / Cluster`
dashboard uses a `cluster` template variable. For this EKS environment,
select `k8s-capstone-dev` in Grafana.

The dashboard's CPU and Memory summary panels depend on the
`cluster` label and the kube-prometheus recording rules.
On 8 December 2026, both panels and the namespace-level CPU Usage
graph displayed live data after enabling the global cluster selector
in the EKS Grafana dashboard sidecar configuration.

The cluster dropdown must be visible (`hide: 0`). If either summary
panel shows No data, check the selected cluster, the
`cluster:node_cpu:ratio_rate5m` recording rule,
`:node_memory_MemAvailable_bytes:sum`, and the Node Exporter
`node_memory_MemTotal_bytes` series.

The saved evidence is
`docs/evidence/grafana-cluster-compute-dashboard-2026-12-08.png`.
The screenshot values are time-dependent, not fixed thresholds.

### Prometheus verification snapshot — 8 December 2026

- Node Exporter: both worker targets UP (`2/2`).
- Kubelet scrape targets: all displayed targets UP.
- kube-state-metrics: target UP (`1/1`).
- `infrastructure-health`: three loaded rules.
- `mbeautycakes-application-health`: three loaded rules.
- CPU and Memory recording-rule queries returned values for
  cluster `k8s-capstone-dev`.

Use `/targets` and `/rules` to recheck current Prometheus state.

## Runtime and cost state

The EKS managed node group was verified ACTIVE on 8 December 2026 with `minSize=2`, `desiredSize=2` and `maxSize=3`; both Kubernetes worker Nodes were `Ready`. On the same date, all 12 listed ArgoCD Applications were Synced and Healthy, the monitoring pods were Running, and Grafana's cluster compute dashboard showed CPU and Memory data. Before a later demonstration, recheck worker capacity, monitoring pod readiness, Prometheus targets and Grafana dashboard data because runtime health can change.

The EKS control plane and retained resources, including load balancers and EBS volumes, may still incur AWS charges. Review current usage and costs before scaling workers or changing retained resources.
