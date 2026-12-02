# Frontend Helm Chart

This chart manages the existing mBeautyCakes React frontend served by Nginx.

## Defaults

- Deployment: `frontend`, one replica
- Image: `mbeautycakes-frontend:1.0.3`
- Pull policy: `Never` (for the current local KIND image)
- Service: `frontend`, ClusterIP, port 80
- Readiness and liveness probes: HTTP GET `/`
- Resources: requests 50m CPU / 64Mi memory; limits 300m CPU / 256Mi memory

The Pod selector/label remains `app: frontend` to match the existing Deployment.
No database, Secret, ConfigMap, or persistent volume is created by this frontend chart.

## Validate with the Docker-based Helm CLI

From the repository root in PowerShell:

```powershell
$repoPath = (Get-Location).Path

docker run --rm --mount "type=bind,source=$repoPath,target=/work" --workdir /work alpine/helm:4.3.1 lint ./helm/frontend

docker run --rm --mount "type=bind,source=$repoPath,target=/work" --workdir /work alpine/helm:4.3.1 template frontend ./helm/frontend --namespace mbeautycakes > ./frontend-rendered.yaml

kubectl apply --dry-run=server -n mbeautycakes -f ./frontend-rendered.yaml
```

These validation commands do not install or upgrade the chart.

## Image overrides

For a registry-hosted image, override `image.repository`, `image.tag`, and set
`image.pullPolicy` to an appropriate value such as `IfNotPresent` or `Always`.
