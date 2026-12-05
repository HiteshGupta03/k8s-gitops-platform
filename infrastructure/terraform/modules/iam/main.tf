
# Current AWS account and region information
data "aws_caller_identity" "current" {}

data "aws_partition" "current" {}

data "aws_region" "current" {}

locals {
  cluster_arn = "arn:${data.aws_partition.current.partition}:eks:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:cluster/${var.cluster_name}"

  load_balancer_controller_role_name = "${var.cluster_name}-aws-lb-controller-role"

  cluster_role_name = "${var.cluster_name}-cluster-role"
  node_role_name    = "${var.cluster_name}-node-role"
  cni_role_name     = "${var.cluster_name}-vpc-cni-role"
  ebs_csi_role_name = "${var.cluster_name}-ebs-csi-role"
}

# --------------------------------------------------
# 1. EKS CLUSTER ROLE
# --------------------------------------------------

data "aws_iam_policy_document" "cluster_assume_role" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["eks.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "cluster" {
  name               = local.cluster_role_name
  description        = "IAM role for EKS cluster control plane"
  assume_role_policy = data.aws_iam_policy_document.cluster_assume_role.json
}

resource "aws_iam_role_policy_attachment" "cluster_policy" {
  role       = aws_iam_role.cluster.name
  policy_arn = "arn:${data.aws_partition.current.partition}:iam::aws:policy/AmazonEKSClusterPolicy"
}

# --------------------------------------------------
# 2. EKS WORKER NODE ROLE
# --------------------------------------------------

data "aws_iam_policy_document" "node_assume_role" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "node" {
  name               = local.node_role_name
  description        = "IAM role for EKS EC2 worker nodes"
  assume_role_policy = data.aws_iam_policy_document.node_assume_role.json
}

resource "aws_iam_role_policy_attachment" "node_worker_policy" {
  role       = aws_iam_role.node.name
  policy_arn = "arn:${data.aws_partition.current.partition}:iam::aws:policy/AmazonEKSWorkerNodePolicy"
}

resource "aws_iam_role_policy_attachment" "node_ecr_policy" {
  role       = aws_iam_role.node.name
  policy_arn = "arn:${data.aws_partition.current.partition}:iam::aws:policy/AmazonEC2ContainerRegistryPullOnly"
}

# SSM access for Ansible remote management
resource "aws_iam_role_policy_attachment" "node_ssm_policy" {
  role       = aws_iam_role.node.name
  policy_arn = "arn:${data.aws_partition.current.partition}:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# --------------------------------------------------
# 3. VPC CNI POD IDENTITY ROLE
# --------------------------------------------------

data "aws_iam_policy_document" "cni_assume_role" {
  statement {
    sid     = "AllowEKSClusterCNIServiceAccount"
    effect  = "Allow"
    actions = ["sts:AssumeRole", "sts:TagSession"]

    principals {
      type        = "Service"
      identifiers = ["pods.eks.amazonaws.com"]
    }

    # Restrict access to the intended EKS cluster.
    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/eks-cluster-arn"
      values   = [local.cluster_arn]
    }

    # Restrict access to the VPC CNI namespace.
    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/kubernetes-namespace"
      values   = [var.cni_namespace]
    }

    # Restrict access to the aws-node service account.
    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/kubernetes-service-account"
      values   = [var.cni_service_account]
    }
  }
}

resource "aws_iam_role" "cni" {
  name               = local.cni_role_name
  description        = "IAM role for Amazon VPC CNI using EKS Pod Identity"
  assume_role_policy = data.aws_iam_policy_document.cni_assume_role.json
}

resource "aws_iam_role_policy_attachment" "cni_policy" {
  role       = aws_iam_role.cni.name
  policy_arn = "arn:${data.aws_partition.current.partition}:iam::aws:policy/AmazonEKS_CNI_Policy"
}

# --------------------------------------------------
# 4. EBS CSI DRIVER POD IDENTITY ROLE
# --------------------------------------------------

data "aws_iam_policy_document" "ebs_csi_assume_role" {
  statement {
    sid     = "AllowEKSClusterEBSCSIServiceAccount"
    effect  = "Allow"
    actions = ["sts:AssumeRole", "sts:TagSession"]

    principals {
      type        = "Service"
      identifiers = ["pods.eks.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/eks-cluster-arn"
      values   = [local.cluster_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/kubernetes-namespace"
      values   = [var.ebs_csi_namespace]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/kubernetes-service-account"
      values   = [var.ebs_csi_service_account]
    }
  }
}

resource "aws_iam_role" "ebs_csi" {
  name               = local.ebs_csi_role_name
  description        = "IAM role for Amazon EBS CSI Driver using EKS Pod Identity"
  assume_role_policy = data.aws_iam_policy_document.ebs_csi_assume_role.json
}

resource "aws_iam_role_policy_attachment" "ebs_csi_policy" {
  role       = aws_iam_role.ebs_csi.name
  policy_arn = "arn:${data.aws_partition.current.partition}:iam::aws:policy/AmazonEBSCSIDriverPolicyV2"
}

# --------------------------------------------------
# 5. AWS LOAD BALANCER CONTROLLER POD IDENTITY ROLE
# --------------------------------------------------

data "aws_iam_policy_document" "load_balancer_controller_assume_role" {
  statement {
    sid     = "AllowEKSLoadBalancerController"
    effect  = "Allow"
    actions = ["sts:AssumeRole", "sts:TagSession"]

    principals {
      type        = "Service"
      identifiers = ["pods.eks.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/eks-cluster-arn"
      values   = [local.cluster_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/kubernetes-namespace"
      values   = [var.load_balancer_controller_namespace]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/kubernetes-service-account"
      values   = [var.load_balancer_controller_service_account]
    }
  }
}

resource "aws_iam_role" "load_balancer_controller" {
  name        = local.load_balancer_controller_role_name
  description = "IAM role for AWS Load Balancer Controller using EKS Pod Identity"

  assume_role_policy = data.aws_iam_policy_document.load_balancer_controller_assume_role.json
}

resource "aws_iam_policy" "load_balancer_controller" {
  name        = "${var.cluster_name}-aws-lb-controller-policy"
  description = "AWS Load Balancer Controller permissions v3.7.1"

  policy = file("${path.module}/policies/aws-load-balancer-controller-v3.7.1.json")
}

resource "aws_iam_role_policy_attachment" "load_balancer_controller" {
  role       = aws_iam_role.load_balancer_controller.name
  policy_arn = aws_iam_policy.load_balancer_controller.arn
}
