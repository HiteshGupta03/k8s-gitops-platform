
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
}
