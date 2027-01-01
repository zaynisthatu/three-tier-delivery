# three-tier-delivery

Web, API and PostgreSQL on EKS, delivered by GitHub Actions with no stored AWS keys.

```mermaid
flowchart LR
  PR[Pull request] --> CI[tests + image build]
  M[Push to main] --> CI --> OIDC[AWS role via OIDC] --> ECR[push, scan gate] --> K[kubectl apply -k] --> R{rollout ok?}
  R -- no --> U[rollout undo]
```

| Tier | What |
|---|---|
| web | unprivileged nginx, LoadBalancer service |
| api | Node.js + Express, 2-5 replicas (HPA), readiness checks the database |
| db | PostgreSQL StatefulSet on an encrypted gp3 volume |

- Images are tagged with the commit SHA. The `rollback` workflow redeploys any earlier SHA.
- A critical ECR scan finding stops the deploy.
- The deploy role can push to `shop/*` and edit the `shop` namespace only.

## Run

Needs the cluster from [eks-platform](https://github.com/zaynisthatu/eks-platform).

```bash
kubectl apply -f k8s/storage.yaml
terraform -chdir=terraform init && terraform -chdir=terraform apply
```

In GitHub, create the `production` environment, variables `DEPLOY_ROLE_ARN` and `AWS_REGION`, and the secret `DB_PASSWORD`. Then run the `deploy` workflow. metrics-server (for the HPA) comes with the platform.

Tests: `cd api && npm install && npm test`

The database runs as a single replica.

Test results: [docs/TEST_OUTPUT.md](docs/TEST_OUTPUT.md)
