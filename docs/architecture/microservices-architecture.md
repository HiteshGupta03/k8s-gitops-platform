
# mBeautyCakes Microservices Architecture

## 1. Project Overview

The existing mBeautyCakes application will be evolved into a
microservices-based application deployed on Kubernetes.

The platform will use Docker, Kubernetes, Helm, ArgoCD,
Terraform, Ansible, Prometheus and Grafana.

## 2. Application Components

### Frontend
- React
- Vite
- Nginx
- Customer-facing user interface

### Auth Service
- Node.js
- Express.js
- JWT authentication
- bcrypt password hashing
- User registration and login
- Database: auth_db

### Catalog Service
- Node.js
- Express.js
- Cake listing and product information
- Categories and pricing
- Database: catalog_db

### Order Service
- Node.js
- Express.js
- Order creation and management
- Order tracking
- Admin order management
- Database: orders_db

## 3. Application Architecture

```text
                     Internet
                        |
                        v
                Kubernetes Ingress
                        |
                        v
                 React Frontend
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
      Auth Service  Catalog Service  Order Service
          |             ^             |
          v             |             |
       auth_db          +-------------+
                        |
                     orders_db

                   catalog_db
                       ^
                       |
                 Catalog Service
```

## 4. Database Ownership

| Database | Owner | Tables |
|---|---|---|
| auth_db | Auth Service | users |
| catalog_db | Catalog Service | cakes |
| orders_db | Order Service | orders, order_items |

Each service owns its data and accesses its own database.

The Order Service obtains product information through
the Catalog Service API instead of directly querying
the Catalog Service database.

## 5. API Routing

| Path | Destination |
|---|---|
| / | Frontend |
| /api/register | Auth Service |
| /api/login | Auth Service |
| /api/cakes | Catalog Service |
| /api/orders | Order Service |
| /api/admin/orders | Order Service |

More specific order paths will also route to Order Service.

## 6. Authentication

1. Customer registers or logs in.
2. Auth Service validates credentials.
3. Auth Service generates a JWT.
4. Frontend sends the JWT with protected requests.
5. Other services verify the JWT using securely
   distributed verification keys.

Secrets must be stored securely and never committed
to GitHub.

## 7. Containerization

Each application will have its own Dockerfile
and independently versioned container image.

## 8. Kubernetes Deployment

The platform will use:
- Kubernetes Deployments
- Services
- Ingress
- ConfigMaps
- Secrets
- Horizontal Pod Autoscaler
- Readiness and liveness probes
- RBAC

## 9. GitOps

ArgoCD will continuously compare the GitOps repository
with the live Kubernetes cluster.

Application deployment changes will be made through
reviewed Git changes.

## 10. Monitoring

Prometheus will collect metrics.

Grafana will visualize:
- CPU and memory
- Request rate
- Error rate
- Pod restarts
- Worker-node health

Alertmanager will send notifications to Slack.
