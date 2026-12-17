// Each piece keeps its original texture coordinates through every turn.
const puzzle = document.querySelector('.puzzle')
const canvas = puzzle.querySelector('canvas')
const atlas = puzzle.querySelector('img')
const controls = puzzle.querySelector('.controls')
const [scramble, solve] = controls.querySelectorAll('button')
const gl = canvas.getContext('webgl2', { antialias: true })

const defaultZoom = .36, distance = 10
let zoom = defaultZoom
function renderer() {
  const program = gl.createProgram()
  function shader(type, source) {
    const part = gl.createShader(type)
    gl.shaderSource(part, '#version 300 es\n' + source)
    gl.compileShader(part)
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part))
    gl.attachShader(program, part)
  }
  shader(gl.VERTEX_SHADER, `
    layout(location=0) in vec3 position;
    layout(location=1) in vec2 uv;
    layout(location=2) in vec2 tile;
    uniform mat4 transform;
    uniform vec2 scale;
    out vec2 local;
    out vec3 point;
    out vec2 origin;
    void main() {
      vec3 p = (transform * vec4(position, 1.)).xyz;
      point = p;
      gl_Position = vec4(p.xy * scale, -p.z / 4., 1. - p.z / ${distance.toFixed(1)});
      local = uv;
      origin = tile;
    }
  `)
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    in vec2 local;
    in vec3 point;
    in vec2 origin;
    uniform sampler2D portraits;
    out vec4 color;
    void main() {
      vec2 q = abs(local - .5) - .414;
      float edge = length(max(q, 0.)) + min(max(q.x,q.y),0.) - .065;
      float aa = max(fwidth(edge), .001);
      float sticker = (1. - smoothstep(-aa, aa, edge)) * step(-.5, origin.x);
      vec2 uv = (origin + local) / vec2(9.,6.);
      vec3 ink = vec3(.055,.073,.11);
      vec3 photo = texture(portraits, uv).rgb;
      vec3 normal = normalize(cross(dFdx(point), dFdy(point)));
      float light = .86 + .14 * dot(normal,vec3(-.45,.95,.85));
      color = vec4(mix(ink, photo, sticker) * light, 1.);
    }
  `)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas)
  gl.generateMipmap(gl.TEXTURE_2D)

  const vertices = []
  // Orient each square with local +Z facing out, +Y toward the top.
  const faces = [[0,0], [0,90], [-90,0], [0,180], [0,-90], [90,0]]
  for (const {home} of pieces) {
    faces.forEach(([x,y], i) => {
      const face = new DOMMatrix().rotate(x,y,0)
      const center = home.matrixTransform(face.inverse())
      const external = center.z > .5
      const col = external ? i%3*3 + 1 + Math.round(center.x) : -1
      const row = Math.floor(i/3)*3 + 1 - Math.round(center.y)
      for (const [u,v] of [[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]]) {
        const p = new DOMPoint(u-.5, .5-v, .5).matrixTransform(face)
        vertices.push(p.x,p.y,p.z,u,v,col,row)
      }
    })
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)
  for (const [index,size,offset] of [[0,3,0],[1,2,3],[2,2,5]]) {
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index,size,gl.FLOAT,false,28,offset*4)
  }
  const transform = gl.getUniformLocation(program,'transform')
  const scale = gl.getUniformLocation(program,'scale')
  return (turn, angle) => {
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const moving = turn && rotation(turn, angle)
    gl.uniform2f(scale,zoom*canvas.height/canvas.width,zoom)
    pieces.forEach((piece,i) => {
      const pose = moving && inLayer(piece,turn) ? moving.multiply(piece.pose) : piece.pose
      gl.uniformMatrix4fv(transform,false,view.multiply(pose).toFloat32Array())
      gl.drawArrays(gl.TRIANGLES,i*36,36)
    })
    bloom.clearRect(0,0,114,100)
    bloom.drawImage(canvas,0,0,114,100)
  }
}

const pieces = []
for (const x of [-1,0,1]) for (const y of [-1,0,1]) for (const z of [-1,0,1]) {
  if (x || y || z) pieces.push({home:new DOMPoint(x,y,z), pose:new DOMMatrix().translate(x,y,z)})
}
const initial = new DOMMatrix().rotate(21,0,0).rotate(0,-31,0)
let view = initial
let draw, turn, angle
const moves = []
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const inLayer = (piece, move) => Math.round(piece.pose[move.axis]) === move.side
function rotation(move, degrees) {
  const axis = ['m41','m42','m43'].map(key => Number(key === move.axis))
  return new DOMMatrix().rotateAxisAngle(...axis,degrees * move.direction)
}

function play(queue) {
  scramble.disabled = solve.disabled = true
  let start
  function frame(now) {
    start ??= now
    while (queue.length) {
      turn = queue[0]
      const t = reduced.matches ? 1 : Math.min(1,(now-start)/170)
      if (t < 1) {
        angle = 90*t*t*(3-2*t)
        draw(turn, angle)
        schedule()
        requestAnimationFrame(frame)
        return
      }
      const matrix = rotation(turn,90)
      for (const piece of pieces) {
        if (!inLayer(piece,turn)) continue
        // Snap to the integer lattice so repeated solves stay exact.
        piece.pose = new DOMMatrix(matrix.multiply(piece.pose).toFloat64Array().map(Math.round))
      }
      queue.shift()
      start = now
    }
    turn = null
    draw()
    scramble.disabled = moves.length > 0
    solve.disabled = !moves.length
  }
  requestAnimationFrame(frame)
}

scramble.onclick = () => {
  const sign = () => Math.random() < .5 ? -1 : 1
  while (moves.length < 12) {
    const axis = ['m41','m42','m43'][Math.floor(Math.random()*3)]
    if (axis !== moves.at(-1)?.axis) moves.push({axis,side:sign(),direction:sign()})
  }
  play([...moves])
}
solve.onclick = () => play(moves.splice(0).reverse().map(m => ({...m,direction:-m.direction})))

// A small, blurred copy of the rendered colors blooms behind the sharp faces.
function layer(name, width, height) {
  const layer = document.createElement('canvas')
  layer.className = name
  layer.width = width
  layer.height = height
  layer.setAttribute('aria-hidden','true')
  canvas.parentNode.append(layer)
  return layer.getContext('2d')
}
const bloom = layer('bloom',114,100)
const wake = layer('wake',912,800)
const colors = ['#239fff','#ff514a','#ffbf19','#07d697','#a574ff','#ff842e']
const corners = pieces.filter(({home:p}) => p.x*p.y*p.z)
const particles = []
const pointers = new Map()
let lastFrame, pending, lastMove
let vx = 0, vy = 0, roll = 0

// Shed small curling currents from the silhouette. Coordinates span 456 x 400.
function emit(flowX,flowY) {
  for (const {pose} of corners) {
    const p = view.multiply(pose)
    const k = 200 * zoom * 1.5 / (1 - 1.5*p.m43/distance)
    const x = p.m41*k, y = -p.m42*k
    if (Math.hypot(x,y) < 118*zoom/defaultZoom || particles.length >= 160) continue
    const swirl = Math.random() * 2 - 1
    particles.push({
      x, y, vx: x*.55 - y*swirl + flowX, vy: y*.55 + x*swirl + flowY,
      curl: swirl*6, life: .55 + Math.random()*.4,
      color: colors[Math.floor(Math.random()*colors.length)]
    })
  }
}

function renderWake(dt) {
  wake.setTransform(2,0,0,2,456,400)
  wake.clearRect(-228,-200,456,400)
  wake.lineCap = 'round'
  for (let i = particles.length-1; i >= 0; i--) {
    const p = particles[i]
    p.life -= dt
    if (p.life <= 0 || reduced.matches) {
      particles.splice(i,1)
      continue
    }
    const a = dt * (p.curl + 2*Math.sin((p.x+p.y)*.035))
    const c = Math.cos(a)*Math.exp(-1.8*dt), s = Math.sin(a)*Math.exp(-1.8*dt)
    const x = p.vx*c - p.vy*s, y = p.vx*s + p.vy*c
    p.vx = x
    p.vy = y
    p.x += x*dt
    p.y += y*dt
    wake.globalAlpha = p.life
    wake.strokeStyle = p.color
    wake.lineWidth = 3*p.life
    wake.beginPath()
    wake.moveTo(p.x,p.y)
    wake.quadraticCurveTo(p.x-x*.04,p.y-y*.04,p.x-x*.08-y*.003*p.curl,p.y-y*.08+x*.003*p.curl)
    wake.stroke()
  }
}

function schedule() {
  if (!pending) pending = requestAnimationFrame(animate)
}
function animate(now) {
  pending = null
  const dt = Math.min(.05,(now-lastFrame)/1000 || .016)
  lastFrame = now
  if (pointers.size && now-lastMove > 80) vx = vy = roll = 0
  if (!pointers.size && (vx || vy || roll)) {
    const decay = Math.exp(-4.6*dt)
    const step = (1-decay)/4.6
    if (!reduced.matches) spin(vx*step,vy*step,roll*step)
    roll *= decay
    vx *= decay
    vy *= decay
    if (reduced.matches || Math.hypot(vx,vy,roll)<2) vx = vy = roll = 0
  }
  if (!reduced.matches && (turn || Math.hypot(vx,vy,roll)>35)) {
    emit(vx*.15,vy*.15)
  }
  renderWake(dt)
  if (particles.length || vx || vy || roll) schedule()
}

function spin(x,y,twist=0) {
  // Screen Y increases downwards. Positive X rotation moves the near face down.
  view = new DOMMatrix().rotate(y,x,-twist).multiply(view)
  draw(turn,angle)
}
// Sample both contacts together so opposite movements in a pinch cancel
// before they can impart any rotational velocity.
let previous, gestureFrame
function sample() {
  const [a,b] = pointers.values()
  if (!b) return {x:a.clientX, y:a.clientY, time:a.timeStamp}
  const x = b.clientX-a.clientX, y = b.clientY-a.clientY
  return {
    x:(a.clientX+b.clientX)/2, y:(a.clientY+b.clientY)/2,
    span:Math.hypot(x,y), angle:Math.atan2(y,x),
    time:Math.max(a.timeStamp,b.timeStamp)
  }
}

function applyGesture() {
  gestureFrame = null
  const current = sample()
  const speed = 240/canvas.clientWidth
  const dx = (current.x-previous.x)*speed, dy = (current.y-previous.y)*speed
  let twist = 0
  if (current.span >= 16 && previous.span >= 16) {
    const delta = current.angle-previous.angle
    twist = Math.atan2(Math.sin(delta),Math.cos(delta))*180/Math.PI
    zoom = Math.min(defaultZoom*1.35, Math.max(defaultZoom*.6, zoom*current.span/previous.span))
  }
  const dt = Math.max(8,current.time-lastMove)
  const rate = Math.min(1000/dt,540/Math.hypot(dx,dy,twist))
  vx = vx*.35 + dx*rate*.65
  vy = vy*.35 + dy*rate*.65
  roll = pointers.size === 2 ? roll*.35 + twist*rate*.65 : 0
  lastMove = current.time
  previous = current
  spin(dx,dy,twist)
  if (!reduced.matches) schedule()
}

canvas.onpointerdown = e => {
  if (e.button !== 0 || pointers.size >= 2) return
  vx = vy = roll = 0
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  previous = sample()
  lastMove = e.timeStamp
}
canvas.onpointermove = e => {
  if (!pointers.has(e.pointerId)) return
  pointers.set(e.pointerId,e)
  if (pointers.size === 1) applyGesture()
  else if (!gestureFrame) gestureFrame = requestAnimationFrame(applyGesture)
}
function release(e) {
  if (!pointers.has(e.pointerId)) return
  if (gestureFrame) {
    cancelAnimationFrame(gestureFrame)
    applyGesture()
  }
  pointers.delete(e.pointerId)
  if (e.type === 'pointercancel' || reduced.matches || e.timeStamp-lastMove>80) vx = vy = roll = 0
  if (pointers.size) previous = sample()
  else schedule()
}
canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release
canvas.onkeydown = e => {
  const delta = {ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15],Home:[0,0]}[e.key]
  if (!delta) return
  e.preventDefault()
  vx = vy = roll = 0
  if (e.key === 'Home') {
    zoom = defaultZoom
    view = initial
    particles.length = 0
    renderWake(0)
  }
  spin(...delta)
}

if (gl) atlas.decode().then(() => {
  draw = renderer()
  puzzle.querySelector('.portrait').hidden = true
  canvas.hidden = controls.hidden = false
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio,2)
    canvas.width = Math.round(canvas.clientWidth*ratio)
    canvas.height = Math.round(canvas.clientHeight*ratio)
    draw(turn,angle)
  }).observe(canvas)
  canvas.onwebglcontextrestored = () => {
    draw = renderer()
    draw(turn,angle)
  }
})
