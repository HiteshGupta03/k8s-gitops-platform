# Auth Service Helm Chart

This chart describes the mBeautyCakes Auth API and its MySQL StatefulSet.

## Existing cluster dependencies

- Namespace: `mbeautycakes` (created outside this chart).
- Existing Secret: `auth-secrets`, with keys `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `MYSQL_ROOT_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_USER`, and `MYSQL_PASSWORD`.
- The chart renders `auth-config` and `auth-db-init` ConfigMaps.
- The MySQL StatefulSet uses the claim template `mysql-data`, storage class `standard`, and size `2Gi`. Keep the StatefulSet name `auth-mysql` and claim-template name unchanged to preserve the existing claim identity `mysql-data-auth-mysql-0`.

## Validate only

From the repository root, using Docker-based Helm:

```powershell
$repoPath = (Get-Location).Path
docker run --rm --mount "type=bind,source=$repoPath,target=/work" --workdir /work alpine/helm:4.3.1 lint ./helm/auth-service
docker run --rm --mount "type=bind,source=$repoPath,target=/work" --workdir /work alpine/helm:4.3.1 template auth-service ./helm/auth-service --namespace mbeautycakes
```

Do not install or upgrade this chart into the existing cluster yet. First compare the rendered resources with the live objects and plan safe adoption. This chart does not create Kubernetes Secrets; secret values must remain outside Git.
