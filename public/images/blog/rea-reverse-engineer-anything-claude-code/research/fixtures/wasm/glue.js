const bytes = await fetch('dino.wasm').then((r) => r.arrayBuffer())
const { instance } = await WebAssembly.instantiate(bytes, { env: { log_speed: (v) => console.debug(v) } })
instance.exports.a()
function frame () {
  instance.exports.b()
  document.getElementById('score').textContent = instance.exports.c()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
