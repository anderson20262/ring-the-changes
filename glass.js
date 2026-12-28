// The window. Stone, lead, glass, the light through it and the colours it throws on the floor are all worked out per pixel.
// 1) glass: how much light every pane gives  2) blur it, near and far  3) drag it sideways into shafts  4) light the room with it
const Glass = (() => {
  const LIB = `#version 300 es
precision highp float;
uniform vec2 res; uniform vec3 cam; uniform vec4 win; uniform float H, gap, time;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
vec2 world(vec2 px){ return cam.xy+(px-.5*res)/cam.z; }
// distance to the edge of one light of the window: a box with a pointed arch on top. Negative inside.
float opening(vec2 q){ float a=win.x*.5, x=abs(q.x-a); if(q.y>=0.) return max(x-a,q.y-win.y*win.z); float r=(a*a+H*H)/(2.*a); return length(vec2(x+r-a,q.y))-r; }
`;
  const VS = `#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0,1); }`;

  const EMIT = LIB + `
uniform sampler2D data, emblem; uniform vec3 pal[9]; uniform vec4 beam; uniform float head[5], flash[9], preview, enc, power; uniform vec2 focus; uniform vec4 fire[4]; uniform vec3 fireC[4]; out vec4 o;
float seg(vec2 p, vec2 a, vec2 b){ vec2 d=b-a, e=p-a; return length(e-d*clamp(dot(e,d)/dot(d,d),0.,1.)); }
float grain(vec2 f, float s){ float an=s*6.283; vec2 r=mat2(cos(an),sin(an),-sin(an),cos(an))*f;
  return .5+.62*noise(f*4.5+s*90.)+.34*(noise(r*vec2(3.,24.)+s*50.)-.5)+.55*smoothstep(.84,.97,noise(f*30.+s*13.)); }
void main(){
  vec2 p=world(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)); float N=win.x, R=win.y, h=win.z, P=N+gap, k=floor((p.x+gap*.5)/P); vec3 c=vec3(0);
  if(k>=0.&&k<win.w){
    vec2 q=vec2(p.x-k*P,p.y); float d=opening(q);
    if(d<0.){
      vec3 sky=vec3(0); for(int i=0;i<4;i++){ vec2 e=(p-fire[i].xy)/fire[i].w; sky+=fireC[i]*fire[i].z*exp(-dot(e,e)); } // whatever is going off outside
      vec2 w=q+.04*(vec2(noise(q*1.6+k*9.),noise(q*1.6+k*9.+40.))*2.-1.); // the glazier's hand
      if(q.y>=0.){
        w=clamp(w,vec2(.002),vec2(N,R*h)-.002); vec2 id=vec2(floor(w.x),floor(w.y/h)), f=vec2(fract(w.x),fract(w.y/h)*h), m=f-vec2(.5,h*.5);
        vec2 b=abs(m)-vec2(.5,h*.5)+.1; float e=.1-length(max(b,0.))-min(max(b.x,b.y),0.);
        vec4 t=texelFetch(data,ivec2(int(id.x),int(k*R+id.y)),0); int bell=int(t.r*255.+.5), kind=int(t.a*255.+.5); float lit=t.g, heat=t.b*2., s=hash(id+k*31.7);
        vec3 base=pal[kind==2?8:bell]; base=mix(base,base*base*1.6+base*.1,s*.55); float g=grain(f,s), edge=smoothstep(0.,.2,e);
        vec3 body=base*g*mix(.5,1.,edge);
        float on=mix(kind==0?.3:.85,1.,power);
        c=body*lit*1.35*power*(1.+sky)+body*sky*.12+(base*heat*1.7+mix(base,vec3(1.,.92,.78),.5)*heat*heat*.35*exp(-dot(m,m)*7.))*on;
        c+=body*(1.-lit)*(kind==0?.045:.2+.06*sin(time*2.2-id.y*.8))*preview;
        float mark=kind==1?smoothstep(.02,-.02,pow(abs(m.x),.62)+pow(abs(m.y),.62)-pow(.2,.62)):kind==2?smoothstep(.035,.015,abs(length(m)-.15)):0.;
        c+=mix(base,vec3(1.),.45)*mark*mix(.42*preview,(.9*lit+heat)*mix(.5,1.,power),step(.02,lit));
        // the player's own path, drawn through the glass like the line in a ringer's notebook
        vec4 r0=texelFetch(data,ivec2(8,int(k*R+id.y)),0); vec2 a0=vec2(r0.r*255.+.5,(id.y+.5)*h); float ds=9.;
        if(id.y>0.){ float x1=texelFetch(data,ivec2(8,int(k*R+id.y)-1),0).r*255.; ds=min(ds,seg(q,a0,vec2(x1+.5,(id.y-.5)*h))); }
        if(id.y<R-1.){ float x1=texelFetch(data,ivec2(8,int(k*R+id.y)+1),0).r*255.; ds=min(ds,seg(q,a0,vec2(x1+.5,(id.y+1.5)*h))); }
        c*=smoothstep(.022,.05,e);
        c+=vec3(1.,.62,.16)*(smoothstep(.05,.02,ds)*mix(.3*preview,1.5*mix(.3,1.,power),r0.g)+exp(-ds*8.)*.2*r0.g*power)*r0.b;
      } else {
        vec2 z=w-vec2(N*.5,-H*.4); float rE=min(N*.265,H*.44), rr=length(z), hd=head[int(k)]*power, e;
        if(rr<rE){ vec4 t=texture(emblem,vec2((z.x/rE*.5+.5+k)/5.,z.y/rE*.5+.5)); vec3 col=pow(t.rgb,vec3(2.2)); c=col*grain(z*1.4,.37+k*.1)*(.035*max(preview,.4)+1.6*hd+.1*sky); e=rE-rr; }
        else { float m=N<5.?N*2.:N, s=(atan(z.x,-z.y)/6.2832+.5)*m, sf=fract(s), ring=rr/rE; int bell=int(mod(floor(s),N));
          e=min(min(min(sf,1.-sf)*6.2832*rr/m,min(abs(ring-1.),abs(ring-1.6))*rE),-d); float sd=hash(vec2(floor(s),ring>1.6?7.:3.)+k*5.);
          c=pal[bell]*grain(z,sd)*mix(.5,1.,smoothstep(0.,.2,e))*(.03*max(preview,.4)+1.05*hd*(1.+sky)+.1*sky+flash[bell]*mix(.12,.55,power)*(ring>1.6?.6:1.)); }
        e=min(e,-q.y); c*=smoothstep(.022,.055,e);
      }
      c*=smoothstep(0.,-.05,d)*mix(1.,.36,focus.y*min(1.,abs(k-focus.x)));
    }
  }
  float bx=p.x-beam.x, inrow=smoothstep(win.z*.66,win.z*.4,abs(p.y-beam.y));
  c+=vec3(1.,.88,.66)*beam.z*inrow*(1.5*exp(-bx*bx*90.)+.24*exp(-bx*bx*2.6)*(bx<0.?1.:.6));
  o=vec4(c*enc,1);
}`;

  const SPARK_VS = `#version 300 es
in vec4 a; in vec3 c; uniform vec2 res; uniform vec3 cam; out vec3 v; void main(){ vec2 px=(a.xy-cam.xy)*cam.z/(.5*res); gl_Position=vec4(px.x,-px.y,0,1); gl_PointSize=a.z*cam.z; v=c*a.w; }`;
  const SPARK_FS = `#version 300 es
precision highp float; in vec3 v; uniform float enc; out vec4 o; void main(){ vec2 d=gl_PointCoord*2.-1.; float s=max(0.,1.-dot(d,d)); float star=exp(-abs(d.x)*14.)*exp(-abs(d.y)*2.5)+exp(-abs(d.y)*14.)*exp(-abs(d.x)*2.5); o=vec4(v*(star*s*1.6+s*s*s*.6)*enc,1); }`;

  const COPY = `#version 300 es
precision highp float; uniform sampler2D t; uniform vec2 px, dir; uniform float tap; out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy*px; if(tap<.5){ o=.25*(texture(t,uv+dir)+texture(t,uv-dir)+texture(t,uv+vec2(dir.x,-dir.y))+texture(t,uv+vec2(-dir.x,dir.y))); return; }
  vec4 s=texture(t,uv)*.196; float w[4]=float[](.175,.121,.066,.028); for(int i=0;i<4;i++){ vec2 d=dir*(float(i)*1.5+1.3); s+=(texture(t,uv+d)+texture(t,uv-d))*w[i]*1.03; } o=s; }`;

  const SHAFT = `#version 300 es
precision highp float; uniform sampler2D t; uniform vec2 px, sun; uniform float tap; out vec4 o; // every point collects the glass lying between it and the sun
void main(){ vec2 uv=gl_FragCoord.xy*px, d=(sun-uv)*tap/30.; float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))); vec3 s=vec3(0); float w=1.,tw=0.;
  for(int i=0;i<30;i++){ vec2 q=uv+d*(float(i)+j); s+=texture(t,q).rgb*w*step(abs(q.x-.5),.5)*step(abs(q.y-.5),.5); tw+=w; w*=.955; } o=vec4(s/tw,1); }`;

  const ROOM = LIB + `
uniform sampler2D glass, near, far, shaft, people; uniform float enc, floorY, dawn, fade, haze; uniform vec2 lamp; out vec4 o;
vec3 stone(vec2 p){ vec2 b=p/vec2(2.3,1.15); float r=floor(b.y); b.x+=.5*mod(r,2.)+hash(vec2(r,3.))*.4; vec2 id=floor(b), f=fract(b); float e=min(min(f.x,1.-f.x)*2.3,min(f.y,1.-f.y)*1.15);
  float n=noise(p*3.)*.5+noise(p*11.)*.3+noise(p*37.)*.2; return vec3(.34,.30,.33)*(.7+.55*hash(id))*(.5+n)*mix(.45,1.,smoothstep(.01,.07,e)); }
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y), uv=gl_FragCoord.xy/res, p=world(px); float inv=1./enc;
  vec3 A=texture(glass,uv).rgb*inv, B=texture(near,uv).rgb*inv, C=texture(far,uv).rgb*inv, S=texture(shaft,uv).rgb*inv, col, moon=mix(vec3(.012,.017,.034),vec3(.085,.06,.062),dawn);
  if(px.y<floorY){
    float P=win.x+gap, k=clamp(floor((p.x+gap*.5)/P),0.,win.w-1.), d=opening(vec2(p.x-k*P,p.y));
    vec3 s=stone(p); float frame=smoothstep(.62,.56,d);
    if(d>0.){ float m=d/.6; vec3 dressed=vec3(.42,.38,.40)*(.62+.5*noise(p*vec2(9.,5.)))*(.75+.45*sin(clamp(m,0.,1.)*14.)*smoothstep(1.,.2,m)); s=mix(s,dressed,frame); }
    col=s*(moon*(1.+.8*smoothstep(1.,0.,length(uv-vec2(.5,.9))))+C*2.6+B*1.5*exp(-max(d,0.)*1.6));
    col=mix(col,A+B*.35,smoothstep(.015,-.015,d)); if(d<0.) col+=moon*.12;
    col*=mix(1.,.45,smoothstep(floorY-res.y*.10,floorY,px.y)*step(0.,d));
  } else {
    float z=(px.y-floorY)/(res.y-floorY), dep=1./(z+.16), X=(px.x-.5*res.x)/res.y; vec2 t=vec2(X*dep*1.5,dep*1.7), id=floor(t), f=fract(t); float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
    vec3 slab=vec3(.24,.21,.24)*(.7+.6*hash(id))*(.6+.8*noise(t*7.))*mix(.4,1.,smoothstep(.0,.05,e/dep*3.));
    vec2 g=vec2(cam.x+(p.x-cam.x)/(1.+z*.9)-z*1.6,win.y*win.z-z*(win.y*win.z+H*.7)); vec2 gu=((g-cam.xy)*cam.z+.5*res)/res; gu.y=1.-gu.y; // the window lying on the floor
    vec3 pool=(texture(near,clamp(gu,.002,.998)).rgb*.75+texture(glass,clamp(gu,.002,.998)).rgb*.25)*inv;
    col=slab*(moon+C*1.5+pool*2.3*(1.-.55*z));
  }
  vec4 q=texture(people,vec2(uv.x,1.-uv.y)); vec2 to=normalize(lamp-uv+1e-4)*vec2(res.y/res.x,1.);
  if(q.a>.003){ float o1=texture(people,vec2(uv.x,1.-uv.y)+vec2(to.x,-to.y)*.0045).a, o2=texture(people,vec2(uv.x,1.-uv.y)+vec2(to.x,-to.y)*.011).a; float rim=clamp(1.-o1,0.,1.)*.9+clamp(1.-o2,0.,1.)*.45;
    vec3 body=q.rgb/max(q.a,.01); col=mix(col,body*body*(moon*1.1+C*.55)+(C*2.4+B*.9+moon*1.5)*rim*(.25+body),q.a); }
  float P0=win.x+gap, k0=clamp(floor((p.x+gap*.5)/P0),0.,win.w-1.), front=mix(.16,1.,smoothstep(-.25,.7,opening(vec2(p.x-k0*P0,p.y))))*mix(1.,.5,smoothstep(floorY,res.y,px.y));
  float dust=0.; for(int i=0;i<2;i++){ vec2 g=(uv*vec2(res.x/res.y,1.))*(i<1?9.:17.)+vec2(time*.05,-time*.03*float(i+1))+float(i)*7.; vec2 c=floor(g); vec2 r=vec2(hash(c),hash(c+9.)); dust+=smoothstep(.045,.0,length(fract(g)-.15-.7*r))*(.4+.6*sin(time*(.6+r.x)+r.y*6.)); }
  col+=S*front*haze*(1.1+3.*max(dust,0.));
  col+=dawn*vec3(.035,.02,.008)*smoothstep(1.,.1,length((uv-vec2(.5,.62))*vec2(1.,1.1)));
  col*=fade; col=max(mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.18),0.); col=1.-exp(-col*1.75); col=mix(col,col*col*(3.-2.*col),.35);
  vec2 v=uv-.5; col*=1.-dot(v,v)*.75; col=pow(max(col,0.),vec3(1./2.2)); col+=(hash(gl_FragCoord.xy+fract(time)*91.)-.5)*.014; o=vec4(col,1);
}`;

  let gl, prog = {}, tex = {}, W, Hh, quad, sparkBuf, enc, cells, N = {}, fmt;
  const compile = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'c'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name, type, size } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = { at: gl.getUniformLocation(p, name), type, size }; }
    return { p, u };
  };
  const target = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const picture = filter => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return { t }; };

  function pass(name, to, uniforms, mode) {
    const { p, u } = prog[name]; gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : W, to ? to.h : Hh);
    let unit = 0;
    for (const [k, v] of Object.entries(uniforms)) { const s = u[k]; if (!s) continue;
      if (s.type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.uniform1i(s.at, unit++); }
      else if (s.type === gl.FLOAT) s.size > 1 ? gl.uniform1fv(s.at, v) : gl.uniform1f(s.at, v);
      else if (s.type === gl.FLOAT_VEC2) gl.uniform2fv(s.at, v); else if (s.type === gl.FLOAT_VEC3) gl.uniform3fv(s.at, v); else gl.uniform4fv(s.at, v); }
    if (!mode) { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }

  return {
    init(canvas) {
      gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); if (!gl) return false;
      const hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); fmt = hdr ? gl.RGBA16F : gl.RGBA8; enc = hdr ? 1 : .25;
      prog = { emit: compile(VS, EMIT), spark: compile(SPARK_VS, SPARK_FS), copy: compile(VS, COPY), shaft: compile(VS, SHAFT), room: compile(VS, ROOM) };
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); sparkBuf = gl.createBuffer();
      tex.data = picture(gl.NEAREST); tex.emblem = picture(gl.LINEAR); tex.people = picture(gl.LINEAR); return true;
    },
    resize(w, h) {
      W = w; Hh = h; for (const k of ['a', 'b', 'b2', 'c', 'c2', 's']) if (tex[k]) { gl.deleteTexture(tex[k].t); gl.deleteFramebuffer(tex[k].f); }
      const q = d => target(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d))); tex.a = target(w, h); tex.b = q(4); tex.b2 = q(4); tex.c = q(16); tex.c2 = q(16); tex.s = q(4);
    },
    // a night's window: n bells wide, rows per light, k lights. pal: colour per bell. heads: a strip of five pictures
    window(night) { N = night; cells = new Uint8Array(9 * night.rows * night.lights * 4); gl.bindTexture(gl.TEXTURE_2D, tex.emblem.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, night.heads); },
    cell(row, col, a, b, c, d) { const i = (row * 9 + col) * 4; cells[i] = a; cells[i + 1] = b; cells[i + 2] = c; cells[i + 3] = d; },
    draw({ time, cam, beam = [0, 0, 0], head, flash, preview = 1, sparks = [], people, floorY, lamp = [.5, .55], sun = [.18, 1.5], dawn = 0, fade = 1, focus = [0, 0], power = 1, fires = [], haze = 1 }) {
      gl.disable(gl.BLEND);
      gl.bindTexture(gl.TEXTURE_2D, tex.data.t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 9, N.rows * N.lights, 0, gl.RGBA, gl.UNSIGNED_BYTE, cells);
      gl.bindTexture(gl.TEXTURE_2D, tex.people.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, people); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const base = { res: [W, Hh], cam, win: [N.n, N.rows, N.paneH, N.lights], H: N.arch, gap: N.gap, time, enc };
      pass('emit', tex.a, { ...base, data: tex.data, emblem: tex.emblem, pal: N.pal, beam: [...beam, 0], head, flash, preview, focus, power, fire: Float32Array.from({ length: 16 }, (_, i) => fires[i >> 2] ? [fires[i >> 2].x, fires[i >> 2].y, fires[i >> 2].amp, fires[i >> 2].r][i & 3] : (i & 3) === 3 ? 1 : 0), fireC: Float32Array.from({ length: 12 }, (_, i) => fires[i / 3 | 0]?.c[i % 3] ?? 0) });
      if (sparks.length) { const f = new Float32Array(sparks.flatMap(s => [s.x, s.y, s.r, s.life, ...s.c])); pass('spark', tex.a, base, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf); gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16); gl.drawArrays(gl.POINTS, 0, sparks.length); gl.disable(gl.BLEND); }
      const blur = (from, to, dir, tap) => pass('copy', to, { t: from, px: [1 / to.w, 1 / to.h], dir, tap });
      blur(tex.a, tex.b, [1 / W, 1 / Hh], 0);
      pass('shaft', tex.s, { t: tex.b, px: [1 / tex.s.w, 1 / tex.s.h], sun, tap: .62 });
      blur(tex.s, tex.b2, [.8 / tex.b.w, 0], 1); blur(tex.b2, tex.s, [0, .8 / tex.b.h], 1);
      blur(tex.b, tex.b2, [1 / tex.b.w, 0], 1); blur(tex.b2, tex.b, [0, 1 / tex.b.h], 1);
      blur(tex.b, tex.c, [1.2 / tex.b.w, 1.2 / tex.b.h], 0); for (let i = 0; i < 2; i++) { blur(tex.c, tex.c2, [(1 + i) / tex.c.w, 0], 1); blur(tex.c2, tex.c, [0, (1 + i) / tex.c.h], 1); }
      pass('room', null, { ...base, glass: tex.a, near: tex.b, far: tex.c, shaft: tex.s, people: tex.people, floorY, lamp, dawn, fade, haze });
    },
  };
})();
