data "aws_ami" "ubuntu" {
  most_recent = true
  owners = ["099720109477"]
  filter { name = "name"; values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"] }
  filter { name = "virtualization-type"; values = ["hvm"] }
}

resource "aws_security_group" "dashboard" {
  name = "${var.instance_name}-sg"
  description = "Network access for realtime queue dashboard"
  ingress { from_port = 22; to_port = 22; protocol = "tcp"; cidr_blocks = [var.allowed_ssh_cidr] }
  ingress { from_port = 80; to_port = 80; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  ingress { from_port = 443; to_port = 443; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
}

resource "aws_instance" "dashboard" {
  ami = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"
  key_name = var.key_name
  vpc_security_group_ids = [aws_security_group.dashboard.id]
  tags = { Name = var.instance_name }
}
