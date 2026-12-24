let t = Task { () -> [Bool] in
  try? await Task.sleep(for: .seconds(5))
  let inside = await withTaskCancellationShield { Task.isCancelled }
  return [Task.isCancelled, inside]
}
t.cancel(); print(await t.value)
