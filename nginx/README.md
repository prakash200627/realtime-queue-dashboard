# TLS setup

Point the DuckDNS record to Terraform's `public_ip`, copy `realtime-queue-dashboard.conf` to `/etc/nginx/sites-available/`, enable it, and obtain the initial certificate before enabling the TLS server block:

```bash
sudo certbot certonly --webroot -w /var/www/certbot -d realtime-queue-dashboard-prakash.duckdns.org
sudo nginx -t && sudo systemctl reload nginx
```

Renewal is handled by Certbot's systemd timer. The containerized frontend listens only on `127.0.0.1:8080`; Nginx is the public TLS boundary.
