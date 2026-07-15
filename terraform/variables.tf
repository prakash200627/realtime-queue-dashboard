variable "key_name" { type = string, description = "Existing EC2 key pair for Ansible SSH access" }
variable "allowed_ssh_cidr" { type = string, description = "CIDR allowed to SSH, for example 203.0.113.10/32" }
variable "instance_name" { type = string, default = "realtime-queue-dashboard" }
