# Helm deployment

Create the two referenced secrets with your GitOps secret controller, then deploy without committing secrets:

```bash
helm upgrade --install realtime-queue-dashboard ./helm/realtime-queue-dashboard \
  --set existingSecret=realtime-queue-secrets \
  --set postgres.existingSecret=realtime-queue-postgres
```

Use immutable image tags in ArgoCD values overrides for repeatable releases.
