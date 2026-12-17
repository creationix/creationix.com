// Each piece keeps its original texture coordinates through every turn.
const puzzle = document.querySelector('.puzzle')
const canvas = puzzle.querySelector('canvas')
const atlas = puzzle.querySelector('img')
const controls = puzzle.querySelector('.controls')
const [scramble, solve] = controls.querySelectorAll('button')
const gl = canvas.getContext('webgl2', { antialias: true })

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
      gl_Position = vec4(p.xy * scale, -p.z / 3., 1.);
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
    const zoom = .38
    gl.uniform2f(scale,zoom*canvas.height/canvas.width,zoom)
    pieces.forEach((piece,i) => {
      const pose = moving && inLayer(piece,turn) ? moving.multiply(piece.pose) : piece.pose
      gl.uniformMatrix4fv(transform,false,view.multiply(pose).toFloat32Array())
      gl.drawArrays(gl.TRIANGLES,i*36,36)
    })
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

function spin(x,y) {
  view = new DOMMatrix().rotate(-y,x,0).multiply(view)
  draw(turn,angle)
}
let drag
canvas.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return
  canvas.setPointerCapture(e.pointerId)
  drag = e
}
canvas.onpointermove = e => {
  if (drag?.pointerId !== e.pointerId) return
  const speed = 240/canvas.clientWidth
  spin((e.clientX-drag.clientX)*speed,(e.clientY-drag.clientY)*speed)
  drag = e
}
canvas.onlostpointercapture = () => { drag = null }
canvas.onkeydown = e => {
  const delta = {ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15],Home:[0,0]}[e.key]
  if (!delta) return
  e.preventDefault()
  if (e.key === 'Home') view = initial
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
