export function createAudit(clock) {
  const events = []
  return {
    record(type, data) {
      events.push({ type, at: clock().toISOString(), ...data })
    },
    list: () => events.map((e) => ({ ...e })),
  }
}
