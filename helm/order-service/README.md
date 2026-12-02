# Order Service Helm Chart

This chart renders the mBeautyCakes Order API and its dedicated MySQL StatefulSet.

## Resources

- `order-service` Deployment and ClusterIP Service (port 5003)
- `orders-mysql` headless Service and StatefulSet (port 3306)
- `order-config` ConfigMap
- `order-db-init` ConfigMap containing `files/01-schema.sql`

## Existing dependencies

The chart references the existing `order-secrets` Secret. It does not create or expose Secret values.
The application reads `DB_USER` and `DB_PASSWORD`; MySQL reads `MYSQL_ROOT_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_USER`, and `MYSQL_PASSWORD`.

## Persistence

The StatefulSet retains the existing `mysql-data` volumeClaimTemplate name, `standard` StorageClass, `ReadWriteOnce` access mode, and 2Gi requested capacity. The generated claim name for the first ordinal is `mysql-data-orders-mysql-0`.

## Validation

Run `helm lint`, `helm template --namespace mbeautycakes`, and a Kubernetes server-side dry run before considering adoption. This chart has not been installed or upgraded by packaging it.

Do not uninstall this release after adopting existing database resources without first reviewing retention and recovery procedures.
