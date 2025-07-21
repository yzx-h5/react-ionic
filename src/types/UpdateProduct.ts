export type UpdateProduct = {
  pid: string,
  aid: string,
  applicantID: string,
  thumbnail: string,
  insureds: Array<object>,
  proposers:  Array<object>,
  plan: object,
  productName: string,
  describe: string,
}