# Catalog Service - HPA Autoscaling Verification

**Date:** 3 December 2026
**Environment:** Local Kubernetes - Docker Desktop
**Namespace:** mbeautycakes

## HPA Configuration

- Minimum replicas: 2
- Maximum replicas: 8
- CPU utilization target: 70%
- Memory utilization target: 80%
- CPU request: 50m
- Memory request: 128Mi

## Scale-Up Test

A temporary load generator was deployed using BusyBox.
Six parallel request loops generated traffic against:

`http://catalog-service:5002/api/cakes`

Observed replica sequence:

`2 -> 4 -> 8`

CPU utilization reached approximately 730% against the 70% target.

## Scale-Down Test

The temporary load generator was deleted.

CPU utilization subsequently dropped to approximately 10-13%.

Observed replica sequence:

`8 -> 3 -> 2`

The HPA automatically returned the Catalog Service to its minimum replica count.

## Final Verification

HPA:
- CPU: 10% / 70%
- Memory: 36% / 80%
- Current replicas: 2
- Minimum replicas: 2
- Maximum replicas: 8

Deployment:
- Ready: 2/2
- Available: 2
- Updated: 2

Pods:
- Both Catalog Service pods Running
- Zero restarts

ArgoCD:
- Sync Status: Synced
- Health Status: Healthy

## Conclusion

Horizontal Pod Autoscaling was successfully implemented through Helm and ArgoCD.

Both automatic scale-up and scale-down were verified using actual application traffic.

No manual Deployment scaling was used during the test.

**Note:** This evidence represents local Docker Desktop validation.
