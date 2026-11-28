import useSWR from 'swr'
import { api } from './api'

export function useCompanies(country = '') {
  return useSWR(['companies', country], ([, c]) => api.listCompanies(c), {
    revalidateOnFocus: false,
  })
}
