import { httpClient } from '@/lib/api/httpClient'
import { unwrapItem, unwrapList, withId } from '@/lib/api/unwrap'

export function createResource(path, { normalize = withId } = {}) {
  const map = (item) => (item ? normalize(item) : item)
  return {
    list: async (query) => unwrapList(await httpClient.get(path, query)).map(map),
    get: async (id) => map(unwrapItem(await httpClient.get(`${path}/${id}`))),
    create: async (body) => map(unwrapItem(await httpClient.post(path, body))),
    update: async (id, body) => map(unwrapItem(await httpClient.patch(`${path}/${id}`, body))),
    replace: async (id, body) => map(unwrapItem(await httpClient.put(`${path}/${id}`, body))),
    remove: async (id) => unwrapItem(await httpClient.delete(`${path}/${id}`)),
  }
}
