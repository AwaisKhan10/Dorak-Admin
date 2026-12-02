const MAX_INFLIGHT = 8

const high = []
const low = []
let inflight = 0

export function scheduleRequest(priority, work) {
  return new Promise((resolve, reject) => {
    const job = { work, resolve, reject }
    if (priority === 'high') high.push(job)
    else low.push(job)
    drain()
  })
}

function drain() {
  while (inflight < MAX_INFLIGHT) {
    const job = high.shift() || low.shift()
    if (!job) return
    inflight += 1
    Promise.resolve()
      .then(job.work)
      .then(job.resolve, job.reject)
      .finally(() => {
        inflight -= 1
        drain()
      })
  }
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function requestPriority(method = 'GET') {
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(String(method).toUpperCase()) ? 'high' : 'low'
}
