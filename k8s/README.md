# Minikube deployment

Create the secret from `secret.example.yaml` after replacing placeholders, then run:

```bash
minikube addons enable ingress
kubectl apply -f k8s/
```

The manifests are declarative and contain no imperative runtime edits, so they are suitable for later ArgoCD management.
