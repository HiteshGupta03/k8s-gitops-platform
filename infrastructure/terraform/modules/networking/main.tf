
data "aws_vpc" "selected" {
  id = var.vpc_id
}

data "aws_subnet" "public" {
  for_each = var.public_subnet_ids
  id       = each.value
}

data "aws_subnet" "private" {
  for_each = var.private_subnet_ids
  id       = each.value
}

locals {
  cluster_tag_key = "kubernetes.io/cluster/${var.cluster_name}"
}

# Validate the existing network before managing subnet tags.
resource "terraform_data" "validate_network" {
  input = data.aws_vpc.selected.id

  lifecycle {
    precondition {
      condition = alltrue([
        for subnet in values(data.aws_subnet.public) :
        subnet.vpc_id == data.aws_vpc.selected.id
      ])
      error_message = "Every public subnet must belong to the selected VPC."
    }

    precondition {
      condition = alltrue([
        for subnet in values(data.aws_subnet.private) :
        subnet.vpc_id == data.aws_vpc.selected.id
      ])
      error_message = "Every private subnet must belong to the selected VPC."
    }

    precondition {
      condition = alltrue([
        for subnet in values(data.aws_subnet.public) :
        subnet.map_public_ip_on_launch
      ])
      error_message = "All public subnets must auto-assign public IPv4 addresses."
    }

    precondition {
      condition = (
        length(toset([
          for subnet in values(data.aws_subnet.public) :
          subnet.availability_zone
        ])) >= 2
      )
      error_message = "Public subnets must span at least two Availability Zones."
    }

    precondition {
      condition = (
        length(toset([
          for subnet in values(data.aws_subnet.private) :
          subnet.availability_zone
        ])) >= 2
      )
      error_message = "Private subnets must span at least two Availability Zones."
    }
  }
}

# Add the EKS cluster identification tag to public subnets.
resource "aws_ec2_tag" "public_cluster" {
  for_each = var.public_subnet_ids

  resource_id = each.value
  key         = local.cluster_tag_key
  value       = "shared"

  depends_on = [terraform_data.validate_network]
}

# Mark public subnets for internet-facing load balancers.
resource "aws_ec2_tag" "public_elb" {
  for_each = var.public_subnet_ids

  resource_id = each.value
  key         = "kubernetes.io/role/elb"
  value       = "1"

  depends_on = [terraform_data.validate_network]
}

# Add the EKS cluster identification tag to private subnets.
resource "aws_ec2_tag" "private_cluster" {
  for_each = var.private_subnet_ids

  resource_id = each.value
  key         = local.cluster_tag_key
  value       = "shared"

  depends_on = [terraform_data.validate_network]
}

# Mark private subnets for internal load balancers.
resource "aws_ec2_tag" "private_internal_elb" {
  for_each = var.private_subnet_ids

  resource_id = each.value
  key         = "kubernetes.io/role/internal-elb"
  value       = "1"

  depends_on = [terraform_data.validate_network]
}
