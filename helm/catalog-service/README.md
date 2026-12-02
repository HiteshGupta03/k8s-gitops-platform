# Catalog Service Helm Chart

This chart renders the mBeautyCakes Catalog API Deployment and ClusterIP Service, plus the Catalog MySQL headless Service and StatefulSet.

## Existing Kubernetes resources

The chart intentionally preserves these names and references:

- `catalog-service` Deployment and Service (port 5002)
- `catalog-mysql` StatefulSet and headless Service
- `catalog-config` ConfigMap
- `catalog-db-init` ConfigMap
- `catalog-secrets` Secret (referenced, not created by this chart)
- `mysql-data` StatefulSet volume-claim template, 2Gi, `standard`, `ReadWriteOnce`

The StatefulSet name and claim-template name are important for retaining the existing claim `mysql-data-catalog-mysql-0` during a carefully planned Helm adoption.

## Validate without installing

From the repository root, set `$repoPath = (Get-Location).Path`, then run:

```powershell
docker run --rm --mount "type=bind,source=$repoPath,target=/work" --workdir /work alpine/helm:4.3.1 lint ./helm/catalog-service

docker run --rm --mount "type=bind,source=$repoPath,target=/work" --workdir /work alpine/helm:4.3.1 template catalog-service ./helm/catalog-service --namespace mbeautycakes
```

Do not install or upgrade this chart until its rendered resources have been compared with the live Catalog resources and a safe resource-adoption plan is approved.

The chart does not create a Kubernetes Secret. The `catalog-secrets` object must exist separately.
