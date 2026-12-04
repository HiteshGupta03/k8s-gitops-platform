
variable "vpc_id" {
  description = "Existing VPC ID for the EKS cluster"
  type        = string
}

variable "cluster_name" {
  description = "EKS cluster name used for subnet tagging"
  type        = string
}

variable "public_subnet_ids" {
  description = "Existing public subnet IDs"
  type        = set(string)

  validation {
    condition     = length(var.public_subnet_ids) >= 2
    error_message = "At least two public subnets are required."
  }
}

variable "private_subnet_ids" {
  description = "Existing private subnet IDs"
  type        = set(string)

  validation {
    condition     = length(var.private_subnet_ids) >= 2
    error_message = "At least two private subnets are required."
  }
}
