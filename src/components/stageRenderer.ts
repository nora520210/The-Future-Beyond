const vertexSource = `
attribute vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`

const fragmentSource = `
precision mediump float;

uniform vec2 uSize;
uniform vec2 uPointer;
uniform float uTime;
uniform float uProgress;

mat2 rotate(float angle) {
  float s = sin(angle), c = cos(angle);
  return mat2(c, -s, s, c);
}

float ribbon(vec3 p) {
  p.xz = rotate(-0.30 + 6.28 * uProgress + uPointer.x * 0.14) * p.xz;
  p.yz = rotate(0.20 + uPointer.y * 0.14) * p.yz;
  p.xy = rotate(-0.35) * p.xy;

  float angle = atan(p.y, p.x);
  float radius = 0.94 + 0.15 * sin(angle + 0.6) + 0.08 * cos(3.0 * angle);
  float depth = 0.23 * cos(2.0 * angle + 0.4) + 0.08 * sin(3.0 * angle);
  float fold = 0.88 * sin(angle + 0.15) + 0.37 * cos(angle * 2.0);
  vec2 section = rotate(fold) * vec2(length(p.xy) - radius, p.z - depth);
  vec2 span = vec2(0.30 + 0.12 * cos(angle - 0.45), 0.065);
  vec2 edge = abs(section) - span;
  float band = length(max(edge, 0.0)) + min(max(edge.x, edge.y), 0.0) - 0.055;
  // The open sector is part of the object, so its cut edges catch the same light.
  float gap = 0.20 - abs(atan(sin(angle - 0.34), cos(angle - 0.34)));
  return max(band, gap * 0.7);
}

vec3 normalAt(vec3 p) {
  const vec2 e = vec2(0.004, 0.0);
  return normalize(vec3(ribbon(p + e.xyy) - ribbon(p - e.xyy),
    ribbon(p + e.yxy) - ribbon(p - e.yxy),
    ribbon(p + e.yyx) - ribbon(p - e.yyx)));
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uSize) / uSize.y;
  vec3 eye = vec3(0.0, 0.0, 3.8);
  vec3 ray = normalize(vec3(uv, -2.35));
  float alongRay = dot(eye, ray);
  float sphere = alongRay * alongRay - dot(eye, eye) + 2.65;
  if (sphere < 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float boundary = sqrt(sphere);
  float t = -alongRay - boundary;
  float farEdge = -alongRay + boundary;
  bool hit = false;
  vec3 p;
  for (int step = 0; step < 48; step++) {
    p = eye + ray * t;
    float d = ribbon(p);
    if (d < 0.0035) { hit = true; break; }
    t += d * 0.53;
    if (t > farEdge) break;
  }
  if (!hit) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 n = normalAt(p);
  vec3 reflected = reflect(ray, n);
  vec3 key = normalize(vec3(-0.56 + 0.12 * sin(uTime * 0.20), 0.71, 0.40));
  vec3 fill = normalize(vec3(0.80, -0.35, 0.22));
  float rim = pow(1.0 - max(dot(n, -ray), 0.0), 3.0);
  float diffuse = max(dot(n, key), 0.0);
  float sheen = pow(max(dot(reflected, key), 0.0), 7.0);
  float glint = pow(max(dot(reflected, fill), 0.0), 19.0);
  float satin = 0.94 + 0.06 * sin(p.x * 193.0 + p.y * 39.0 + p.z * 44.0);
  float palette = smoothstep(0.0, 1.0, uProgress);
  vec3 base = mix(vec3(0.47, 0.24, 0.115), vec3(0.16, 0.31, 0.58), palette);
  vec3 light = mix(vec3(1.0, 0.74, 0.44), vec3(0.64, 0.80, 1.0), palette);
  vec3 bronze = base * (0.22 + 0.78 * diffuse) * satin;
  bronze += light * (sheen * 0.92 + rim * 0.28);
  bronze += vec3(0.48, 0.68, 0.98) * glint * 0.54;
  gl_FragColor = vec4(bronze / (bronze + 0.54), 1.0);
}
`

export function createStageRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return

  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)
    if (!shader) return
    gl!.shaderSource(shader, source)
    gl!.compileShader(shader)
    if (gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) return shader
    gl!.deleteShader(shader)
  }

  const vertex = compile(gl.VERTEX_SHADER, vertexSource)
  const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource)
  const program = gl.createProgram()
  const triangle = gl.createBuffer()
  if (vertex && fragment && program && triangle) {
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
  }
  if (vertex) gl.deleteShader(vertex)
  if (fragment) gl.deleteShader(fragment)
  if (!program || !triangle || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    gl.deleteBuffer(triangle)
    return
  }

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const size = gl.getUniformLocation(program, 'uSize')
  const pointer = gl.getUniformLocation(program, 'uPointer')
  const time = gl.getUniformLocation(program, 'uTime')
  const progress = gl.getUniformLocation(program, 'uProgress')

  return {
    resize() {
      const scale = Math.min(window.devicePixelRatio, 630 / Math.max(canvas.clientWidth, canvas.clientHeight, 1))
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size, canvas.width, canvas.height)
    },
    draw(seconds: number, reading: number, x: number, y: number) {
      gl.uniform1f(time, seconds)
      gl.uniform1f(progress, reading)
      gl.uniform2f(pointer, x, y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteBuffer(triangle)
      gl.deleteProgram(program)
    },
  }
}
