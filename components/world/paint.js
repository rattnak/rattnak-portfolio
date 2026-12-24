// The painted look: brush-textured surfaces, drawn characters, and a brush filter over the scenery.
import * as THREE from "three";
const NOISE = `
  float h31(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }
  float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ return vn(p)*.55 + vn(p*2.1 + 7.)*.3 + vn(p*4.3 + 3.)*.15; }`;
export const time = { value: 0 };
export const mood = { value: new THREE.Vector3(1, 1, 1) }; // the light of the place, shared by everything drawn on top

// Scenery: lit normally, with washes of a second color and dry brush streaks along the grain.
export function wash(
  color,
  second = color,
  { scale = 1, grain = [1, 1, 1], amount = 0.9, clouds = false, ...more } = {},
) {
  const m = new THREE.MeshLambertMaterial({ color, ...more }),
    under = { value: new THREE.Color(second) };
  m.userData.second = under.value;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { second: under, t: time });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 wp;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
      #ifdef USE_INSTANCING
      wp = (modelMatrix*instanceMatrix*vec4(position, 1.)).xyz;
      #else
      wp = (modelMatrix*vec4(position, 1.)).xyz;
      #endif`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nuniform vec3 second; uniform float t; varying vec3 wp;${NOISE}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      { vec3 q = wp*${scale.toFixed(2)}*vec3(${grain.map((g) => g.toFixed(2))}); float a = fbm(q), b = fbm(q*5. + 11.);
        diffuseColor.rgb = mix(diffuseColor.rgb, second, smoothstep(.35, .68, a)*${amount.toFixed(2)}); diffuseColor.rgb *= .86 + .3*b;
        ${clouds ? "diffuseColor.rgb *= mix(vec3(.62,.70,.80), vec3(1.), smoothstep(.40, .56, fbm(vec3(wp.x*.07 - t*.02, 3., wp.z*.05))));" : ""} }`,
      );
  };
  return m;
}

// Drawn things: two flat tones and a soft edge between them.
const SUN = new THREE.Vector3(-0.72, 0.6, 0.5).normalize();
export const sunDirection = SUN;
export function drawn(
  color,
  { map = null, regions = "", side = THREE.FrontSide, tint = [0.68, 0.6, 0.7], dim = 0, alphaTest = 0, clip = null } = {},
) {
  return new THREE.ShaderMaterial({
    side,
    clipping: !!clip,
    clippingPlanes: clip,
    uniforms: {
      color: { value: new THREE.Color(color) },
      map: { value: map },
      sun: { value: SUN },
      tint: { value: new THREE.Vector3(...tint) },
      dim: { value: dim },
      mood,
      fade: { value: 0 },
    },
    vertexShader: `
    varying vec3 vN, op, wp, vV; varying vec2 u;
    #include <clipping_planes_pars_vertex>
    void main(){ u = uv; op = position; vec4 w = modelMatrix*vec4(position, 1.); vec4 mvPosition = viewMatrix*w;
    #include <clipping_planes_vertex>
    wp = w.xyz; vV = cameraPosition - w.xyz; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `
    uniform vec3 color, sun, tint; uniform sampler2D map; uniform float dim, fade; uniform vec3 mood; varying vec3 vN, op, wp, vV; varying vec2 u;${NOISE}
    #include <clipping_planes_pars_fragment>
    float edge(float a, float w){ return smoothstep(w, -w, a); }
    void main(){
      #include <clipping_planes_fragment>
      vec3 c = color, n = normalize(vN); if (!gl_FrontFacing) n = -n; float ao = 1.;
      ${map ? `vec4 m = texture2D(map, u); ${alphaTest ? `if (m.a < ${alphaTest.toFixed(2)}) discard;` : ""} c *= m.rgb;` : ""}
      ${regions}
      float l = dot(n, sun) + (vn(wp*9.) - .5)*.10, lit = smoothstep(.06, .17, l)*ao*(1. - dim);
      c *= .95 + .09*vn(wp*vec3(16., 5., 16.));
      vec3 o = c*mix(tint, vec3(1.05, 1.0, .93), lit);
      float rim = pow(1. - max(dot(n, normalize(vV)), 0.), 3.5)*smoothstep(-.1, .5, dot(n, sun)); o += rim*vec3(.32,.23,.11)*(1. - dim);
      o = mix(o, vec3(dot(o, vec3(.33)))*.35 + vec3(.115,.078,.05), fade*.78); gl_FragColor = vec4(o*mood, 1.);
      #include <colorspace_fragment>
    }`,
  });
}
// A thin ink line: the same shape, slightly larger, seen from behind.
export const ink = (width, color = "#5A3B2A", clip = null) =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    clipping: !!clip,
    clippingPlanes: clip,
    uniforms: { w: { value: width }, color: { value: new THREE.Color(color) } },
    vertexShader: `uniform float w;
    #include <clipping_planes_pars_vertex>
    void main(){ vec4 p = modelViewMatrix*vec4(position, 1.); vec4 mvPosition = p;
    #include <clipping_planes_vertex>
    vec3 n = normalize(normalMatrix*normal); p.xyz += n*w*(.75 + .5*sin(position.y*7. + position.x*5.)*.5); gl_Position = projectionMatrix*p; }`,
    fragmentShader: `uniform vec3 color;
    #include <clipping_planes_pars_fragment>
    void main(){
    #include <clipping_planes_fragment>
    gl_FragColor = vec4(color, 1.);
  #include <colorspace_fragment>
  }`,
  });

// Brush filter: each pixel takes the calmest nearby patch, which turns detail into strokes.
export class Brush {
  constructor(renderer) {
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.target = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType });
    this.done = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    const quad = (fragmentShader) =>
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: {
          src: { value: null },
          px: { value: new THREE.Vector2() },
          size: { value: new THREE.Vector2() },
          gain: { value: new THREE.Vector3(1, 1, 1) },
        },
        vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }",
        fragmentShader,
      });
    this.filter = quad(`uniform sampler2D src; uniform vec2 px; varying vec2 u;
      void main(){ vec3 best = vec3(0.); float low = 1e9;
        for (int q = 0; q < 4; q++){ vec2 d = vec2(q == 0 || q == 2 ? -1. : 1., q < 2 ? -1. : 1.); vec3 m = vec3(0.), s = vec3(0.);
          for (int i = 0; i <= 4; i++) for (int j = 0; j <= 4; j++){ vec3 c = sqrt(clamp(texture2D(src, u + d*vec2(float(i), float(j))*px).rgb, 0., 4.)); m += c; s += c*c; }
          m /= 25.; s = abs(s/25. - m*m); float v = s.r + s.g + s.b; if (v < low){ low = v; best = m; } }
        gl_FragColor = vec4(best*best, 1.); }`);
    this.paper = quad(`uniform sampler2D src; uniform vec2 size; uniform vec3 gain; varying vec2 u;${NOISE}
      void main(){ vec3 c = texture2D(src, u).rgb*gain; vec2 p = u*size; float g = vn(vec3(p*.45, 1.))*.6 + vn(vec3(p*.12, 5.))*.4;
        c *= .955 + .09*g; float lum = dot(c, vec3(.3,.59,.11)); c = mix(vec3(lum), c, .93); c = c*.965 + vec3(.013,.011,.012); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`);
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.filter);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }
  resize(w, h) {
    this.target.setSize(w, h);
    this.done.setSize(w, h);
    this.filter.uniforms.px.value.set(1 / w, 1 / h);
    this.paper.uniforms.size.value.set(w, h);
  }
  paint(scene, camera) {
    const r = this.renderer;
    r.setRenderTarget(this.target);
    r.clear();
    r.render(scene, camera);
    this.filter.uniforms.src.value = this.target.texture;
    this.mesh.material = this.filter;
    r.setRenderTarget(this.done);
    r.render(this.scene, this.camera);
    r.setRenderTarget(null);
  }
  show() {
    this.paper.uniforms.src.value = this.done.texture;
    this.mesh.material = this.paper;
    this.renderer.render(this.scene, this.camera);
  }
}
export const canvasTexture = (w, h, draw) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
