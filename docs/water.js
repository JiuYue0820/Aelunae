'use strict';

// A shallow sheet of moving water. Sample a virtual sky with a perturbed
// reflection vector so that ripples narrow as they approach the horizon.
function createWater(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const vertex = `
    attribute vec2 point;
    varying vec2 uv;
    void main() {
      uv = point * vec2(.5, -.5) + .5;
      gl_Position = vec4(point, 0., 1.);
    }`;
  const fragment = `
    precision highp float;
    varying vec2 uv;
    uniform float time;
    uniform float center;
    uniform float width;
    uniform float aspect;
    uniform vec2 pointer;
    uniform float age;
    float hash(vec2 p) {
      vec3 v = fract(p.xyx * vec3(.1031, .1030, .0973));
      v += dot(v, v.yzx + 33.33);
      return fract((v.x + v.y) * v.z);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
                 mix(hash(i + vec2(0,1)),hash(i + 1.), f.x), f.y);
    }
    float bell(float x) { return exp(-x*x); }
    void main() {
      float z = uv.y;
      float depth = 1. / (z + .23);
      vec2 p = vec2((uv.x - .5) * aspect * 1.75, 8.) * depth;
      float t = time * .28;
      float swell = noise(p*.62 + vec2(-t,t*.34));
      p.y += swell * 1.8;
      float slope = (noise(p*vec2(1.5,2.65) + t) - .5) * .8;
      slope += (noise(p*vec2(3.,6.) - vec2(t,2.*t)) - .5) * .45;
      slope += (noise(p*vec2(9.,12.) + vec2(t,3.*t)) - .5) * .23;
      slope += (noise(p*vec2(17.,27.) - vec2(3.*t,t)) - .5) * .095;
      float d = length((uv - pointer)*vec2(aspect,1.6));
      slope += .32*sin(d*40.-age*8.)*exp(-age)*bell((d-age*.38)*6.);
      float x = (uv.x - center + .05*slope + .04*(swell-.5)) / width;
      float a = .23 + z*.8 + slope*(.55+z);
      float sun = bell(x*(10. - 4.*z)) * (.17+1.12*bell((a-.38)*8.));
      float haze = bell(x*3.8) * (.17+.42*bell((a-.5)*4.));
      float flicker = smoothstep(.18,.56,slope) * bell(x*4.);
      vec3 c = vec3(.032,.025,.07) + vec3(.18,.11,.42)*bell(x*2.9);
      c += vec3(.42,.28,.68)*haze + vec3(.81,.72,1.)*sun + vec3(.42,.35,.76)*flicker;
      c += vec3(.11,.08,.19) * (.45+slope) * bell(x*1.6);
      c = c / (1. + max(c - .53, 0.) * .61);
      c *= (1. - .67*z) * (.22 + .78*smoothstep(.0,.06,z));
      c += (hash(gl_FragCoord.xy) - .5) * .013;
      gl_FragColor = vec4(c,1.);
    }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
  const uniform = name => gl.getUniformLocation(program, name);
  const clock = uniform('time'), age = uniform('age'), pointer = uniform('pointer');
  let seconds = 0, previous = 0, frame = 0, rippleAt = -10;
  let visible = false, paused = false;

  function draw() {
    gl.uniform1f(clock, seconds);
    gl.uniform1f(age, seconds - rippleAt);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(1920 / rect.width, devicePixelRatio, 2);
    canvas.width = Math.round(rect.width * scale);
    canvas.height = Math.round(rect.height * scale);
    gl.viewport(0,0,canvas.width,canvas.height);
    const mobile = matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)').matches;
    gl.uniform1f(uniform('aspect'), rect.width / rect.height);
    gl.uniform1f(uniform('center'), mobile ? .53 : .625);
    gl.uniform1f(uniform('width'), mobile ? 2.25 : 1.);
    draw();
  }
  function tick(now) {
    if (now - previous >= 32) {
      seconds += Math.min((now - previous) / 1000, .08);
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', () => { canvas.hidden = true; paused = true; sync(); });
  resize();
  return {
    pause(value) { paused = value; sync(); },
    ripple(event) {
      if (paused || !visible || seconds - rippleAt < .65) return;
      const rect = canvas.getBoundingClientRect();
      if (event.clientY < rect.top || event.clientY > rect.bottom) return;
      rippleAt = seconds;
      gl.uniform2f(pointer, event.clientX / rect.width, (event.clientY - rect.top) / rect.height);
    },
  };
}
