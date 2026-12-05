variable "cluster_name" {
  description = "EKS cluster name"
  type        = string
}

variable "kubernetes_version" {
  description = "Kubernetes version for EKS"
  type        = string
  default     = "1.37"
}

variable "project_name" {
  description = "Capstone project name"
  type        = string
}

variable "environment" {
  description = "Deployment environment"
  type        = string
}

variable "cluster_role_arn" {
  description = "IAM role ARN for EKS control plane"
  type        = string
}

variable "node_role_arn" {
  description = "IAM role ARN for EKS worker nodes"
  type        = string
}

variable "cni_role_arn" {
  description = "IAM role ARN for VPC CNI Pod Identity"
  type        = string
}

variable "control_plane_subnet_ids" {
  description = "Private subnet IDs for EKS control plane ENIs"
  type        = set(string)
}

variable "node_subnet_ids" {
  description = "Public subnet IDs for development worker nodes"
  type        = set(string)
}

variable "cluster_endpoint_public_access_cidrs" {
  description = "Allowed public IPv4 CIDRs for EKS API access"
  type        = set(string)

  validation {
    condition = (
      length(var.cluster_endpoint_public_access_cidrs) > 0 &&
      alltrue([
        for cidr in var.cluster_endpoint_public_access_cidrs :
        can(cidrhost(cidr, 0)) && cidr != "0.0.0.0/0"
      ])
    )

    error_message = "Provide at least one valid IPv4 CIDR and do not allow 0.0.0.0/0."
  }
}

variable "node_instance_types" {
  description = "EC2 instance types for EKS workers"
  type        = list(string)
  default     = ["t3a.medium"]
}

variable "node_desired_size" {
  description = "Desired number of worker nodes"
  type        = number
  default     = 2
}

variable "node_min_size" {
  description = "Minimum number of worker nodes"
  type        = number
  default     = 2
}

variable "node_max_size" {
  description = "Maximum number of worker nodes"
  type        = number
  default     = 3
}

variable "node_disk_size" {
  description = "Worker node root volume size in GiB"
  type        = number
  default     = 20
}

variable "vpc_cni_addon_version" {
  description = "EKS VPC CNI add-on version"
  type        = string
  default     = "v1.23.3-eksbuild.2"
}

variable "pod_identity_addon_version" {
  description = "EKS Pod Identity Agent add-on version"
  type        = string
  default     = "v1.5.0-eksbuild.3"
}

variable "coredns_addon_version" {
  description = "EKS CoreDNS add-on version"
  type        = string
  default     = "v1.14.7-eksbuild.35"
}

variable "kube_proxy_addon_version" {
  description = "EKS kube-proxy add-on version"
  type        = string
  default     = "v1.37.0-eksbuild.39"
}

variable "ebs_csi_role_arn" {
  description = "IAM role ARN for EBS CSI Driver Pod Identity"
  type        = string
}

variable "ebs_csi_addon_version" {
  description = "EKS EBS CSI Driver add-on version"
  type        = string
  default     = "v1.69.0-eksbuild.1"
}

variable "metrics_server_addon_version" {
  description = "EKS Metrics Server add-on version"
  type        = string
  default     = "v0.9.1-eksbuild.2"
}

variable "load_balancer_controller_role_arn" {
  description = "IAM role ARN for AWS Load Balancer Controller Pod Identity"
  type        = string
}