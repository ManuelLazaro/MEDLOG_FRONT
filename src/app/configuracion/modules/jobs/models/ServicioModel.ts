export interface ServicioModel{
  id: number
  jobName: string
  cronExpression: string
  active: boolean
  tipo: string
}
export interface ChangeStatusServicioModel{
  id: number
  cron: string
  active: boolean
}
