import{r as e,i as g,s as x,p as w,j as o,W as y,g as b}from"./index-Bk8wpKqe.js";import{C as D,V as v,u as M}from"./react-three-fiber.esm-BkUTFQum.js";const j=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,A=`
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uAspect;

  float silkWave(vec2 p, float t) {
    float w1 = sin(p.x * 2.4 + p.y * 1.15 - t * 0.42);
    float w2 = sin(p.x * 4.1 - p.y * 2.3 + t * 0.31 + w1 * 0.65);
    float w3 = cos(p.y * 3.4 + p.x * 1.6 - t * 0.24 + w2 * 0.45);
    return w1 * 0.45 + w2 * 0.35 + w3 * 0.2;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(max(uAspect, 0.75), 1.0);

    // Gentle pointer/touch ripple influence
    vec2 ptr = (uPointer - 0.5) * vec2(max(uAspect, 0.75), 1.0);
    float dist = length(p - ptr);
    float ripple = exp(-dist * 2.6) * sin(dist * 10.0 - uTime * 1.5) * 0.06;

    float t = uTime * 0.85;
    float h = silkWave(p + vec2(0.0, ripple), t);
    float hx = silkWave(p + vec2(0.03, ripple), t) - h;
    float hy = silkWave(p + vec2(0.0, 0.03 + ripple), t) - h;

    vec3 normal = normalize(vec3(-hx * 5.2, -hy * 5.2, 1.0));
    vec3 lightDir = normalize(vec3(0.45 + (uPointer.x - 0.5) * 0.4, 0.55, 0.78));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);

    float diff = clamp(dot(normal, lightDir), 0.0, 1.0);
    // Anisotropic satin sheen highlight
    float spec = pow(clamp(dot(normal, halfVec), 0.0, 1.0), 14.0);
    float fresnel = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), 2.2);

    vec3 noir = vec3(0.095, 0.022, 0.048);
    vec3 burgundy = vec3(0.32, 0.065, 0.145);
    vec3 rose = vec3(0.56, 0.24, 0.30);
    vec3 champagne = vec3(0.88, 0.77, 0.66);

    float fold = smoothstep(-0.85, 0.85, h);
    vec3 col = mix(noir, burgundy, fold * 0.88);
    col = mix(col, rose, smoothstep(0.52, 0.96, diff) * 0.26 + fresnel * 0.14);
    col += champagne * spec * 0.22;

    // Subtle right-side illumination behind the arched campaign portrait
    float spot = smoothstep(1.15, 0.0, length((uv - vec2(0.72, 0.44)) * vec2(1.1, 1.0)));
    col += vec3(0.24, 0.09, 0.12) * spot * 0.55;

    // Delicate lace-weave micro texture (ultra subtle)
    float weave = sin(uv.x * 180.0 + h * 1.6) * sin(uv.y * 140.0 - h * 1.4);
    col += weave * 0.008;

    // Elegant vignette darkening edges for text legibility
    float vig = smoothstep(1.08, 0.25, length(uv - vec2(0.52, 0.5)));
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;function E({pointerRef:a}){const t=e.useRef(),r=e.useRef(new v(.65,.45)),c=e.useMemo(()=>({uTime:{value:0},uPointer:{value:new v(.65,.45)},uAspect:{value:1.5}}),[]);return M(({size:n},l)=>{if(!t.current||document.hidden)return;const i=Math.min(l,.05);t.current.uniforms.uTime.value+=i,t.current.uniforms.uAspect.value=n.width/Math.max(n.height,1),r.current.x+=(a.current.x-r.current.x)*Math.min(1,i*3),r.current.y+=(a.current.y-r.current.y)*Math.min(1,i*3),t.current.uniforms.uPointer.value.copy(r.current)}),e.useEffect(()=>()=>{t.current&&t.current.dispose()},[]),o.jsxs("mesh",{frustumCulled:!1,children:[o.jsx("planeGeometry",{args:[2,2]}),o.jsx("shaderMaterial",{ref:t,vertexShader:j,fragmentShader:A,uniforms:c,depthWrite:!1,depthTest:!1})]})}function S({hostRef:a,pointerRef:t}){const[r,c]=e.useState(!1),[n,l]=e.useState(!0),[i,p]=e.useState(!1),[f,m]=e.useState(!1);return e.useEffect(()=>{m(g()),c(x()&&!w())},[]),e.useEffect(()=>{if(!r||!(a!=null&&a.current))return;const s=new IntersectionObserver(([u])=>l(u.isIntersecting),{rootMargin:"80px 0px",threshold:0});return s.observe(a.current),()=>s.disconnect()},[r,a]),!r||i?null:o.jsx(y,{fallback:null,children:o.jsx("div",{className:"hero-fabric-canvas","aria-hidden":"true",children:o.jsx(D,{frameloop:n?"always":"demand",dpr:b(f),orthographic:!0,camera:{position:[0,0,1],zoom:1},gl:{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"default"},onCreated:({gl:s})=>{const u=s.domElement,d=h=>{h.preventDefault(),p(!0)};u.addEventListener("webglcontextlost",d,{once:!0})},children:o.jsx(E,{pointerRef:t})})})})}export{S as default};
