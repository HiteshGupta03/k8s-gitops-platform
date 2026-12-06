
module "networking" {
  source = "../../modules/networking"

  vpc_id             = var.vpc_id
  cluster_name       = var.cluster_name
  public_subnet_ids  = var.public_subnet_ids
  private_subnet_ids = var.private_subnet_ids
}

module "iam" {
  source = "../../modules/iam"

  cluster_name = var.cluster_name

  access_trusted_principal_arn = var.access_trusted_principal_arn
}
module "eks" {
  source = "../../modules/eks"

  cluster_name = var.cluster_name
  project_name = var.project_name
  environment  = var.environment

  kubernetes_version = "1.37"

  cluster_role_arn = module.iam.cluster_role_arn
  node_role_arn    = module.iam.node_role_arn
  cni_role_arn     = module.iam.cni_role_arn

  ebs_csi_role_arn = module.iam.ebs_csi_role_arn

  control_plane_subnet_ids = module.networking.private_subnet_ids
  node_subnet_ids          = module.networking.public_subnet_ids

  cluster_endpoint_public_access_cidrs = var.cluster_endpoint_public_access_cidrs

  load_balancer_controller_role_arn = module.iam.load_balancer_controller_role_arn
  staging_developer_role_arn        = module.iam.staging_developer_role_arn
  production_readonly_role_arn      = module.iam.production_readonly_role_arn

  node_instance_types = var.node_instance_types
  node_min_size       = var.node_min_size
  node_desired_size   = var.node_desired_size
  node_max_size       = var.node_max_size
}
module "ecr" {
  source = "../../modules/ecr"

  project_name = var.project_name
  environment  = var.environment
}