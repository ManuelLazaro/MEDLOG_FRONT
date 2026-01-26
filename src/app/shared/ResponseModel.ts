export interface ResponseModel<T> {
  success: boolean
  message: string
  data: T
  status: number
}
