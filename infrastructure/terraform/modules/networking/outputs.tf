
output "vpc_id" {
  description = "Selected existing VPC ID"
  value       = data.aws_vpc.selected.id
}

output "vpc_cidr_block" {
  description = "Selected VPC CIDR block"
  value       = data.aws_vpc.selected.cidr_block
}

output "public_subnet_ids" {
  description = "Public subnets for EKS worker nodes"
  value       = sort(tolist(var.public_subnet_ids))
}

output "private_subnet_ids" {
  description = "Private subnets for EKS control-plane ENIs"
  value       = sort(tolist(var.private_subnet_ids))
}

output "availability_zones" {
  description = "Availability Zones used by the network"
  value = sort(tolist(toset(concat(
    [for subnet in values(data.aws_subnet.public) : subnet.availability_zone],
    [for subnet in values(data.aws_subnet.private) : subnet.availability_zone]
  ))))
}
