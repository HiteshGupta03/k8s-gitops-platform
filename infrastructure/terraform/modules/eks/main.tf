locals {
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

# --------------------------------------------------
# EKS CONTROL PLANE LOG GROUP
# --------------------------------------------------

resource "aws_cloudwatch_log_group" "cluster" {
  name              = "/aws/eks/${var.cluster_name}/cluster"
  retention_in_days = 7

  tags = local.common_tags
}

# --------------------------------------------------
# EKS CLUSTER
# --------------------------------------------------

resource "aws_eks_cluster" "this" {
  name     = var.cluster_name
  role_arn = var.cluster_role_arn
  version  = var.kubernetes_version

  # We will install and manage the required add-ons
  # explicitly through Terraform.
  bootstrap_self_managed_addons = false

  enabled_cluster_log_types = [
    "api",
    "audit",
    "authenticator"
  ]

  access_config {
    authentication_mode                         = "API"
    bootstrap_cluster_creator_admin_permissions = true
  }

  vpc_config {
    subnet_ids = sort(tolist(var.control_plane_subnet_ids))

    endpoint_private_access = true
    endpoint_public_access  = true

    public_access_cidrs = sort(
      tolist(var.cluster_endpoint_public_access_cidrs)
    )
  }

  tags = local.common_tags

  depends_on = [
    aws_cloudwatch_log_group.cluster
  ]
}

# --------------------------------------------------
# EKS POD IDENTITY AGENT
# --------------------------------------------------

resource "aws_eks_addon" "pod_identity_agent" {
  cluster_name  = aws_eks_cluster.this.name
  addon_name    = "eks-pod-identity-agent"
  addon_version = var.pod_identity_addon_version

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  tags = local.common_tags
}

# --------------------------------------------------
# AMAZON VPC CNI
# --------------------------------------------------

resource "aws_eks_addon" "vpc_cni" {
  cluster_name  = aws_eks_cluster.this.name
  addon_name    = "vpc-cni"
  addon_version = var.vpc_cni_addon_version

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  # Give the aws-node service account dedicated IAM
  # permissions through EKS Pod Identity.
  pod_identity_association {
    role_arn        = var.cni_role_arn
    service_account = "aws-node"
  }

  depends_on = [
    aws_eks_addon.pod_identity_agent
  ]

  tags = local.common_tags
}

# --------------------------------------------------
# EKS MANAGED NODE GROUP
# --------------------------------------------------

resource "aws_eks_node_group" "workers" {
  cluster_name    = aws_eks_cluster.this.name
  node_group_name = "${var.cluster_name}-workers"

  node_role_arn = var.node_role_arn

  # Development nodes use public subnets because
  # this VPC currently has no NAT Gateway.
  subnet_ids = sort(tolist(var.node_subnet_ids))

  ami_type       = "AL2023_x86_64_STANDARD"
  capacity_type  = "ON_DEMAND"
  instance_types = var.node_instance_types
  disk_size      = var.node_disk_size

  scaling_config {
    desired_size = var.node_desired_size
    min_size     = var.node_min_size
    max_size     = var.node_max_size
  }

  update_config {
    max_unavailable = 1
  }

  labels = {
    environment = var.environment
    project     = var.project_name
  }

  tags = local.common_tags

  # Ensure CNI and Pod Identity configuration exists
  # before worker nodes are created.
  depends_on = [
    aws_eks_addon.vpc_cni
  ]
}

# --------------------------------------------------
# KUBE-PROXY ADD-ON
# --------------------------------------------------

resource "aws_eks_addon" "kube_proxy" {
  cluster_name  = aws_eks_cluster.this.name
  addon_name    = "kube-proxy"
  addon_version = var.kube_proxy_addon_version

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  depends_on = [
    aws_eks_node_group.workers
  ]

  tags = local.common_tags
}

# --------------------------------------------------
# COREDNS ADD-ON
# --------------------------------------------------

resource "aws_eks_addon" "coredns" {
  cluster_name  = aws_eks_cluster.this.name
  addon_name    = "coredns"
  addon_version = var.coredns_addon_version

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  depends_on = [
    aws_eks_node_group.workers
  ]

  tags = local.common_tags
}

# --------------------------------------------------
# AMAZON EBS CSI DRIVER ADD-ON
# --------------------------------------------------

resource "aws_eks_addon" "ebs_csi_driver" {
  cluster_name  = aws_eks_cluster.this.name
  addon_name    = "aws-ebs-csi-driver"
  addon_version = var.ebs_csi_addon_version

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  pod_identity_association {
    role_arn        = var.ebs_csi_role_arn
    service_account = "ebs-csi-controller-sa"
  }

  depends_on = [
    aws_eks_addon.pod_identity_agent,
    aws_eks_node_group.workers
  ]

  tags = local.common_tags
}

# --------------------------------------------------
# 7. AWS LOAD BALANCER CONTROLLER POD IDENTITY
# --------------------------------------------------

resource "aws_eks_pod_identity_association" "load_balancer_controller" {
  cluster_name    = aws_eks_cluster.this.name
  namespace       = "kube-system"
  service_account = "aws-load-balancer-controller"
  role_arn        = var.load_balancer_controller_role_arn

  depends_on = [
    aws_eks_addon.pod_identity_agent,
    aws_eks_node_group.workers
  ]
}

# --------------------------------------------------
# KUBERNETES METRICS SERVER
# --------------------------------------------------

resource "aws_eks_addon" "metrics_server" {
  cluster_name  = aws_eks_cluster.this.name
  addon_name    = "metrics-server"
  addon_version = var.metrics_server_addon_version

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  depends_on = [
    aws_eks_node_group.workers
  ]

  tags = local.common_tags
}