// Draws one object at a time on a canvas, lit by many small lights whose results are averaged, so shadows are soft.
import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { objects, poses } from './objects.js';

const R = new T.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: true });
R.setPixelRatio(1); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
document.body.append(R.domElement);

// A dark room with a few softboxes gives the glossy highlights.
const room = new T.Scene(), box = (w, h, p, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); room.add(m); };
room.background = new T.Color('#8d93b8').multiplyScalar(.55);
box(7, 5, [-5, 7, 5], '#fff', 9); box(2, 9, [8, 1, 3], '#dfe6ff', 6); box(9, 2, [0, -7, 5], '#ffd9e8', 1.2); box(3, 3, [2, 5, 8], '#fff', 3); box(12, 12, [0, 0, -9], '#6d74a8', .5);
const env = new T.PMREMGenerator(R).fromScene(room, .02).texture;

const scene = new T.Scene(); scene.environment = env; scene.environmentIntensity = .95;
const cam = new T.PerspectiveCamera(17, 1, 1, 60); cam.position.set(0, .6, 15.2); cam.lookAt(0, 0, 0);
const wall = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ color: '#0c0633', opacity: .66 })); wall.position.z = -1.6; wall.receiveShadow = true; scene.add(wall);
const sun = new T.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.normalBias = .02; sun.shadow.bias = -.0006;
Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 30 }); scene.add(sun, sun.target);

const add = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=texture2D(t,u)*k;}', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, transparent: true, depthTest: false, depthWrite: false }));
const out = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D t;varying vec2 u;
vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,n=1.-d*d/(p+d-.76);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
void main(){vec4 c=texture2D(t,u);float a=clamp(c.a,0.,1.);vec3 r=a>0.?neutral(c.rgb/a):vec3(0.);r=mix(r*12.92,1.055*pow(max(r,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,r));
vec2 e=min(u,1.-u);a*=smoothstep(0.,.14,min(e.x,e.y))*smoothstep(.015,.13,a);gl_FragColor=vec4(r*a,a);}`, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending }));

const rand = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
let made = {};
function build(name) {
    if (made[name]) return made[name];
    const g = objects[name](), hold = new T.Group(), turn = new T.Group(); g.rotation.set(...(poses[name] || [.22, -.42, .04]).map(Number)); hold.add(g); turn.add(hold);
    g.updateMatrixWorld(true);
    const b = new T.Box3(); g.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.userData.glass; o.receiveShadow = !o.material.userData.glass; b.expandByObject(o, true); } });
    const s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), k = 3.05 / Math.max(s.x, s.y, s.z * .9);
    hold.scale.setScalar(k); hold.position.copy(c).multiplyScalar(-k);
    return made[name] = turn;
}
window.shoot = (name, size, turnBy = 0, n = 72) => {
    R.setSize(size, size, false);
    const o = build(name); scene.add(o); o.rotation.set(0, turnBy, 0);
    const opt = { type: T.HalfFloatType }, a = new T.WebGLRenderTarget(size, size, opt), sum = new T.WebGLRenderTarget(size, size, { type: T.FloatType });
    R.setRenderTarget(sum); R.clear();
    for (let i = 0; i < n; i++) {
        const u = rand(i + 1, 2), v = rand(i + 1, 3), key = i % 3 < 2;
        if (key) { const q = Math.sqrt(u) * 2.6, t = v * 6.283; sun.position.set(-3.7 + q * Math.cos(t), 6.4 + q * Math.sin(t) * .6, 10 + q * Math.sin(t) * .8); sun.intensity = 4.3; }
        else { const t = v * 6.283, z = .25 + .75 * u, r = Math.sqrt(1 - z * z); sun.position.set(r * Math.cos(t) * 11, r * Math.sin(t) * 11, z * 11); sun.intensity = 2.3; }
        cam.setViewOffset(size, size, rand(i + 1, 5) - .5, rand(i + 1, 7) - .5, size, size);
        R.setRenderTarget(a); R.clear(); R.render(scene, cam);
        add.material.uniforms.t.value = a.texture; add.material.uniforms.k.value = 1 / n; R.autoClear = false; R.setRenderTarget(sum); add.render(R); R.autoClear = true;
    }
    R.setRenderTarget(null); R.clear(); out.material.uniforms.t.value = sum.texture; out.render(R);
    scene.remove(o); a.dispose(); sum.dispose();
    return R.domElement.toDataURL('image/png');
};
window.names = Object.keys(objects);
const one = new URLSearchParams(location.search).get('o'); if (one) window.shoot(one, 800);
window.ready = true;
