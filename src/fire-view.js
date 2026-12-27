// The same moving contours for the hearth and a grass fire. Cards track the
// view, while a continuous front in world space holds its shape on a slope.
import * as THREE from 'three';

const flame = `
varying vec2 v;
varying float s;
uniform float time;
uniform float wind;
void main(){
 float tau = 1.57079633*time;
 float y=v.y, x=(v.x-.5)*2.;
 float gust=.058*sin(tau*2.-4.*y)+.02*sin(tau*5.-3.*y);
 float t=tau*5.0+s;
 x-=y*(wind+gust*3.4);
 float k=13.*y-t;
 float l=.105*sin(k+sin(k*0.8+s)*.61)+.063*sin(y*23.-tau*8.+s+3.*x);
 float lean=0.105*sin(y*5.-tau*2.+s);
 x+=(l*.76+lean*.7)*(.15+1.15*y);
 float f=.99-1.42*y-(2.16+1.4*y)*pow(abs(x),1.06);
 f=max(f,.80-y*1.68-3.63*abs(x+.274-.17*y+.047*sin(k+2.5)));
 f=max(f,.71-y*1.69-3.4*abs(x-.28+.166*y+.035*cos(k*1.5)));
 float fine=sin(14.*x+sin(28.*y-8.*tau+s+7.*x)*1.18+13.*y-t)*.66+
   sin(22.*x-26.*y+tau*11.+s+1.3*sin(6.*x+11.*y-tau*4.))*.3+
   cos(38.*x+31.*y-14.*tau)*.12;
 f+=(.08+.095*y)*fine+(.024+.12*y)*sin(20.*y+7.*x-tau*7.+s);
 f+=.053*sin(8.*y-tau*3.+s);
 f=min(f,y*6.-.024-.82*x*x+.044*sin(x*26.+s));
 f=min(f,1.05-y*1.1);
 float aa=max(.018,fwidth(f)*.57);
 float c=smoothstep(-aa,aa,f);
 float glow=pow(max(0.,1.-length(vec2(x*1.03,(y-.29)*1.4))),2.)*.43;
 float a=max(c*.99,glow);
 a*=smoothstep(.0,.035,v.y)*(1.-smoothstep(.93,1.,v.y));
 if(a<.003)discard;
 vec3 rgb=mix(vec3(1.,.038,.002),vec3(1.,.223,.01),smoothstep(.023-aa,.049+aa,f));
 rgb=mix(rgb,vec3(1.,.68,.041),smoothstep(.143-aa,.186+aa,f));
 rgb=mix(rgb,vec3(1.,.953,.52),smoothstep(.368-aa,.456+aa,f));
 if(wind>.25){rgb=mix(vec3(1.,.076,.002),rgb,smoothstep(.04,.31,y+.145*sin(s*3.)+.15));a*=smoothstep(.0,.046,v.y)*(.979-.164*y);rgb=mix(rgb,vec3(1.,.41,.016),.135);}
 gl_FragColor=vec4(rgb,a);
 #include <colorspace_fragment>
 if(wind>.25)gl_FragColor.rgb*=gl_FragColor.a;
}`;
const smoke = `
varying vec2 v;
varying float s;
uniform float time;
uniform float wind;
float wave(vec2 p){
 return .55*sin(2.4*p.x+sin(2.74*p.y))+.45*cos(2.53*p.y+sin(3.55*p.x));
}
void main(){
 float t=time*1.57079633;
 float y=v.y,x=v.x-.5-(wind+.055*sin(6.54*y-t+s))*y;
 vec2 p=vec2(x*5.+s, y*8.-2.*t/2.53+s);
 float n=wave(p)+.33*wave(p*2.)+.13*wave(p*4.);
 x+=n*.047;
 float r=abs(x*1.95);
 float d=(1.-smoothstep(.032,.21+.48*y+.05*n,r))*smoothstep(.0,.17,y)*(1.-smoothstep(.13,.96,y));
 float m=.86+.21*n;
 vec3 rgb=mix(vec3(.39,.17,.065),vec3(.063,.056,.055)*m,smoothstep(.04,.31,y));
 gl_FragColor=vec4(rgb,d*m*(wind>.16?.91:.22));
 #include <colorspace_fragment>
}`;
export const frontFragment = `
varying vec3 zone;
uniform float time;
void main(){
 float t=time*1.57079633;
 float x=zone.x, y=zone.y;
 float gust=.069*sin(1.2*x-2.*t-2.1*y)+.019*sin(x-4.*t-3.52*y);
 float a=x-y*(.347+gust);
 float q=sin(5.*y-5.*t+1.3*a);
 float b=a+(.071+.017*y)*sin(5.5*y-6.*t+2.*a+.5*sin(a*2.-2.*t+1.3*y))+.054*sin(a*5.+y*4.-5.*t);
 float s=sin(b*2.09+1.36+.58*sin(.84*y-t+b*1.1)+.46*cos(1.6*b+2.*t-1.42*y))*.49+.5;
 float h=(.76+1.525*s+.55*sin(4.13*b-.56+.6*q)+.256*sin(8.42*b+1.7*y-t)+.37*cos(b*1.05+2.35*y-2.*t))*zone.z;
 float k=sin(b*7.7-y*2.8+1.08*sin(y*5.4-5.*t+b*3.65)+1.2*sin(b*5.1+y*4.2-5.*t));
 float u=sin(4.92*b+5.9*y-6.*t+.9*sin(y*2.3-b*3.2-3.*t))*.5+.5;
 float f=h-y+.42*(1.-smoothstep(.0,1.08,y)) + .44*k + .265*q + .155*sin(10.*y-10.*t-2.76*b+1.82*k);
 f+=.184*sin(14.4*b+4.*y+1.45*sin(6.76*b-9.*y+8.*t)+.53*q);
 f+=.106*sin(23.7*b+14.*y-11.*t+.74*k)*sin(4.7*b-6.*y+8.*t);
 f=min(f,zone.z*3.1-.43-.35*y);
 f=min(f,4.14-y);
 float aa=max(.02,.45*fwidth(f));
 float solid=smoothstep(-aa,aa,f);
 float glow=pow(max(0.,1.-max(0.,-f)*1.14),2.)*.26;
 float alpha=max(solid*.992,glow)*smoothstep(.042,.32,y)*(1.-smoothstep(3.42,4.14,y))*smoothstep(.065,.31,zone.z);
 if(alpha<.005)discard;
 float level=f*.62+.18*u+.1*k-.068*y;
 vec3 c=mix(vec3(1.,.04,.002),vec3(1.,.201,.003),smoothstep(.05-aa,.21+aa,level));
 c=mix(c,vec3(1.,.55,.016),smoothstep(.355-aa,.486+aa,level));
 c=mix(c,vec3(1.,.876,.252),smoothstep(.77-aa,1.04+aa,level));
 c=mix(c,vec3(1.,.98,.65),smoothstep(1.2,1.8,level));
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>

}`;

const ember = `
varying vec2 v;
varying float s;
void main(){
    gl_FragColor = vec4(1.,.32+.41*fract(s),.027,1.-smoothstep(.2,.52,length(v-.5)));
    #include <colorspace_fragment>
}`;

// A single instance buffer per layer. One update per fire snapshot, no CPU
// work per ember or flame on the intervening frames.
const billboard = `
uniform float time;
uniform float wind;
attribute vec4 site;
attribute vec2 detail;
varying vec2 v;
varying float s;
void main(){
    v=uv;
    s=detail.y;
    vec4 pos=modelViewMatrix*vec4(site.xyz,1.);
    vec2 size=vec2(detail.x,site.w);
    #ifdef SPARK
        float t=fract(time*(.5+.25*floor(mod(s,3.)))+fract(s*7.12));
        float a=t*9.+s*33.;
        pos.xyz+=mat3(viewMatrix)*vec3((wind*t+.07*sin(a))*size.y,.1+t*size.y,.04*sin(.74*a));
        size=size.xx*vec2(1.,2.2)*pow(max(0.,sin(3.14159*t)),.65);
    #endif
    // Cylindrical billboards with a small tilt for the overhead game camera.
    vec3 up=mat3(viewMatrix)*vec3(0.,1.,0.);
    vec3 right=vec3(1.,0.,0.);
    vec3 vertical=normalize(up+vec3(0.,.39,0.));
    #ifndef SPARK
        pos.xyz+=vertical*size.y*.5;
    #endif
    pos.xyz+=right*(position.x*size.x)+vertical*(position.y*size.y);
    gl_Position=projectionMatrix*pos;
}`;

const campTime = { value: 0 };
const materials = new Map();
function material(layer, camp, clock) {
    if (camp && materials.has(layer)) return materials.get(layer);
    const wind = layer === 'smoke' ? (camp ? 0.13 : 0.285) : camp ? 0.095 : 0.618;
    const mat = new THREE.ShaderMaterial({
        uniforms: { time: clock, wind: { value: wind } },
        defines: layer === 'spark' ? { SPARK: 1 } : {},
        vertexShader: billboard,
        fragmentShader: layer === 'spark' ? ember : layer === 'smoke' ? smoke : flame,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
    });
    // Side tongues overlap across cells. Keep the brightest flame instead
    // of painting a farther card's orange boundary over a white-hot centre.
    if (!camp && layer === 'flame') {
        mat.blending = THREE.CustomBlending;
        mat.blendEquation = THREE.MaxEquation;
        mat.blendSrc = mat.blendDst = THREE.OneFactor;
    }
    if (camp) materials.set(layer, mat);
    return mat;
}

export function fireLayer(parent, layer, capacity, clock = campTime) {
    const camp = clock === campTime;
    const geo = new THREE.InstancedBufferGeometry();
    const card = new THREE.PlaneGeometry();
    geo.setIndex(card.index);
    for (const id of ['position', 'uv']) geo.setAttribute(id, card.attributes[id]);
    const site = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    const detail = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 2), 2);
    geo.setAttribute('site', site);
    geo.setAttribute('detail', detail);
    const mesh = new THREE.Mesh(geo, material(layer, camp, clock));
    mesh.name = 'fire.' + layer;
    mesh.raycast = () => {};
    if (camp) {
        geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.63, 0), 1.62);
        mesh.onBeforeRender = () => {
            clock.value = (performance.now() * 0.001) % 4096;
        };
    } else mesh.frustumCulled = false;
    mesh.renderOrder = layer === 'smoke' ? 1 : layer === 'spark' ? 4 : 3;
    parent.add(mesh);
    let count = 0;
    mesh.visible = false;
    return {
        put(x, y, z, height, width, seed) {
            if (count >= capacity || height <= 0) return;
            site.setXYZW(count, x, y, z, height);
            detail.setXY(count, width, seed);
            count++;
        },
        flush() {
            mesh.visible = count > 0;
            geo.instanceCount = count;
            if (count) site.needsUpdate = detail.needsUpdate = true;
            count = 0;
        },
    };
}

export function campfire() {
    const group = new THREE.Group();
    group.name = 'campfire';
    const tongues = fireLayer(group, 'flame', 4),
        haze = fireLayer(group, 'smoke', 1),
        sparks = fireLayer(group, 'spark', 16);
    tongues.put(0, 0.055, 0, 0.931, 0.82, 0);
    tongues.put(0.113, 0.049, 0.09, 0.509, 0.41, 4);
    tongues.put(-0.098, 0.041, 0.093, 0.61, 0.44, 9);
    tongues.put(0.036, 0.025, 0.21, 0.244, 0.3, 14);
    haze.put(0, 0.263, -0.12, 1.34, 0.967, 0);
    for (let i = 0; i < 16; i++)
        sparks.put(0.104 * Math.cos(i * 2.4), 0.065, 0.104 * Math.sin(i * 2.4), 0.48 + 0.071 * (i % 8), 0.013 + 0.002 * (i % 5), i * 1.831);
    for (const layer of [tongues, haze, sparks]) layer.flush();
    return group;
}
