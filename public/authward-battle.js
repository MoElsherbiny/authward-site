/*
 * Authward · binary battle · red and blue  |  No dependencies, no network requests
 * Put this file in your public folder. Include it once, inside <body> or with defer.
 * <script defer src="/authward-battle.js" data-content="1280" data-top="60"></script>
 * data-content = width of the centered area to leave clear (CSS pixels).
 * data-top = reserved header height. data-strength = 0 to 1.6. data-speed = 0.25 to 2.
 * For manual mounting use data-manual and call window.AuthwardBattle.mount(options).
 * The returned controller exposes pause(), play(), setStrength(n), setContent(n), destroy().
 *
 * Site additions to the original script:
 * - mount({host}) draws a band inside an element instead of the page margins.
 * - setColors([zero, one], dust) recolours every field, for the light theme.
 * - mount({host,sides:1}) draws a single fight across the whole element.
 * - setBias([zero, one]) fades one side, 0 to 1, so the page can say which side won.
 */
(() => {
  'use strict';
  const PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = x => (x = clamp(x), x*x*(3-2*x));
  const fract = x => x - Math.floor(x);
  function random(seed) {
    return () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296);
  }
  // Pixel fonts, stored as horizontal runs so each digit can use one filled path.
  const bits = [
    ['01110','11011','10001','10001','10001','11011','01110'],
    ['00100','01100','10100','00100','00100','00100','11111']
  ].map(bitmap => bitmap.flatMap((row,y) =>
    Array.from(row.matchAll(/1+/g),m=>[m.index,y,m[0].length])));
  // The shapes remain distinct without relying on color. Keep the dust neutral.
  let palette = ['#63aaff','#ff787a'], white = '#b4bed2';
  const bias = [1,1], goal = [1,1], live = new Set();
  // One persistent fragment per occupied font cell, generated only at startup.
  const pieces = bits.map((runs,type)=>{
    const rng=random(491+type);
    return runs.flatMap(([col,row,len])=>Array.from({length:len},(_,j)=>{
      const x=col+j-2, y=row-3;
      const a=Math.atan2(y,x)+(rng()-.5)*1.42;
      const radius=6+13*rng();
      return {x,y,dx:cos(a)*radius,dy:sin(a)*radius,
        delay:rng()*.075,life:.72+.46*rng(),push:4+7*rng()};
    }));
  });
  const cycle = 20;
  function makeField(ctx, W, H, side, dpr) {
    const r = random(4729+side*8402);
    const narrow=W<274;
    const num = Math.min(4,Math.max(1,Math.round(H / 500)));
    const step = H/num;
    const scale = Math.min(1.25,Math.max(.82,W/384),step/435);
    const w = W/scale, h = H/scale;
    const dust = Array.from({length:Math.round(w*h/880)}, () => ({
      x:r()*w,y:r()*h,f:r(),a:.05+.16*r(),big:r()>.92,phase:r()*PI2
    }));
    // The foremost digits share an encounter. A local clock drives both sides,
    // so a block, a counter and the recoil always land at the same place and time.
    const groups = [];
    const mix=(a,b,t)=>a+(b-a)*t;
    const easeOut=t=>1-(1-clamp(t))**3;
    const lanes=narrow && w<142 ? 1 : 2;
    const pitch=lanes===1 ? Math.min(w*.26,24) : 27;
    for(let i=0;i<num;i++) {
      const slope=(i+side)%2 ? -1 : 1;
      const g={x:w*(narrow ? .47:.457+slope*.027),y:step/scale*(i+.5+(side?-.046:.048)),
        slope, phase:r()*PI2, rows:[]};
      const order=lanes===1 ? [0,-1,1] : [0,-2,1,-1,0,2,1,-1];
      const offset=1.55 + i*1.34 + side*3.72 + r()*.71;
      for(let lane=-7;lane<=7;lane++){
        const n=Math.abs(lane);
        if(narrow && n*pitch>w*.56+15) continue;
        const row={lane, units:[], events:[], seed:r()*PI2};
        // Offset the exchanges across the front. Adjacent fighters have room to turn.
        order.forEach((index,j)=>{
          if(index!==lane)return;
          const ranged=(j+i+side)%3===1;
          const ev={at:offset+j*cycle/order.length+r()*.48, attacker:((j+side+i+Math.floor(j/3))%2?1:-1),
            turn:r()<.5?-1:1, reach:6+r()*6, windup:2.13+r()*.56,
            ranged, counter:1.05+r()*.42, 
            sparks:Array.from({length:5},()=>({a:r()*PI2,len:6+r()*15,b:r()*1.1+.95}))};
          row.events.push(ev);
        });
        for(const dir of [-1,1]){
          const type=(dir===1?1:0) ^ (i%2) ^ side;
          const home=59+n*9+r()*8;
          for(let rank=0;rank<Math.min(24,Math.ceil(Math.max(w,360)/23));rank++){
            const lead=n<=lanes && rank===0;
            if(!(n<=lanes && rank<3) && r()<.09+n*.058+rank*.021) continue;
            const u=home+rank*24+r()*5;
            if(u>(narrow?Math.min(260,step/scale*.51):Math.max(w*.86,280))) break;
            const s=r();
            row.units.push({dir,type,lead,u,rank,amp:(r()-.5)*(4+1.45*n),
              size:lead?2:s>.82?1.74:s>.34?1.42:1.1,
              opacity:lead ? .54+r()*.059:(.29+r()*.27)*(1-n*.062)*(1-rank*.035),
              p:r()*PI2});
          }
        }
        // A slot takes its next neighbor as its source after a hit.
        for(let j=0;j<row.units.length;j++){
          const b=row.units[j], next=row.units[j+1];
          b.next=next && next.dir===b.dir ? next : null;
          if(b.lead) for(const e of row.events) if(b.dir===e.attacker) e.type=b.type;
        }
        g.rows.push(row);
      }
      groups.push(g);
    }
    let strength, angle;
    function fade(x,y) {
      return strength*smooth((w-x)/(w*.285))*smooth((x+16)/Math.min(60,w*.46))*smooth(y/68)*smooth((h-y)/68);
    }
    function box(x,y,b,a,color=white) {
      if(a<.012) return;
      ctx.globalAlpha=clamp(a);
      ctx.fillStyle=color;
      if(side) x=w-x;
      ctx.fillRect(Math.round(x-b/2),Math.round(y-b/2),b,b);
    }
    function digit(x,y,s,t,a){
      if (a<.024) return;
      const px=scale*dpr;
      const left=(x-2.5*s)*px, top=(y-3.5*s)*px;
      ctx.globalAlpha=clamp(a*bias[t]);
      ctx.fillStyle=palette[t];
      ctx.beginPath();
      for (const [col,row,len] of bits[t]){
        const x0=Math.round(col*s*px),y0=Math.round(row*s*px);
        ctx.rect((left+x0)/px,(top+y0)/px,(Math.round((col+len)*s*px)-x0)/px,
          (Math.round((row+1)*s*px)-y0)/px);
      }
      ctx.fill();
    }
    // Local coordinates are distance along the line of attack and across it.
    // The meeting point drifts slowly while each fighter follows its own curve.
    function project(g,along,across){
      if(narrow) return [g.cx+g.slope*across,g.cy+along];
      return [g.cx+.8*along-.6*g.slope*across,
              g.cy+.6*g.slope*along+.8*across];
    }
    function parry(g,ev,dt,line){
      if(dt<0||dt>.46)return;
      const f=dt/.46, [x,y]=project(g,-ev.attacker*ev.reach,line);
      for(const s of ev.sparks){
        const radius=2+s.len*easeOut(f)*.42;
        box(x+cos(s.a)*radius,y+sin(s.a)*radius,s.b,fade(x,y)*.28*(1-f)**2,palette[ev.type]);
      }
    }
    function shatter(g,b,ev,dt,line){
      if(dt>1.26)return;
      const [x,y]=project(g,b.dir*((narrow?7.45:6.85)+ev.reach),line);
      const gain=fade(x,y)*b.opacity;
      for(const cell of pieces[b.type]){
        const f=clamp((dt-cell.delay)/cell.life);
        if(f===1)continue;
        const drift=easeOut(f);
        const push=b.dir*cell.push*drift;
        const px=x+(side?-1:1)*(cell.x*b.size+cell.dx*drift)+(narrow?0:push*.8);
        const py=y+cell.y*b.size+cell.dy*drift+push*(narrow?1:g.slope*.6)+6*f*f;
        const size=b.size*(1-.48*f);
        ctx.globalAlpha=clamp(gain*(1-smooth(f)));
        ctx.fillStyle=palette[b.type];
        ctx.fillRect((side?w-px:px)-size/2,py-size/2,size,size);
      }
    }
    function resting(g,row,b,line,follow){
      const depth=sin(angle+g.phase+row.lane*.38-b.u*.013+b.dir*.54);
      const stepIn=b.lead?0:follow*20*Math.exp(-.33*(b.rank-1));
      return [b.dir*(b.u+6*depth+2*sin(angle*2+b.p)-stepIn),line+b.amp+sin(angle*2+b.p)*2];
    }
    function followAt(t,q,rank){
      return smooth((t+2.46-rank*.21)/2.69)*(1-smooth((q-.12)/2.55));
    }
    function duels(g,row,seconds){
      const {lane,seed}=row;
      const drift=2.6*sin(angle*2+seed);
      const line=lane*pitch+drift;
      let ev, t;
      for(const e of row.events){
        const age=cycle*fract((seconds-e.at+4)/cycle)-4;
        if(age>=-3.3 && age<5.65){ev=e;t=age;break;}
      }
      if(ev){
        const {attacker,ranged}=ev;
        // A ranged opening is sidestepped. The defender then closes in.
        if(ranged && t>=-.86 && t<.25){
          for(let j=0;j<7;j++){
            const f=(t+.86-j*.033)/1.05;
            if(f<0||f>1)continue;
            const [x,y]=project(g,attacker*(30-72*f),line-ev.turn*3);
            box(x,y,j?1.45:2.5,fade(x,y)*.52*(1-j/7)*smooth(f*6)*smooth((1-f)*5),palette[ev.type]);
          }
        }
        if(!ranged)parry(g,ev,t,line);
      }
      for(const b of row.units){
        const {dir,rank,type,lead}=b;
        let {p,size,opacity}=b;
        const q=ev?t-ev.counter:-10;
        const attack=ev && dir===ev.attacker;
        const follow=ev?followAt(t,q,rank):0;
        let [z,cross]=resting(g,row,b,line,follow);
        let advance=0, wake=lead?1:0;
        if(attack && q>=0){
          // At impact the actual glyph becomes particles. All remaining ranks
          // advance one slot. Only the farthest new recruit fades in from the rear.
          if(lead)shatter(g,b,ev,q,line);
          const src=b.next;
          const delay=.16+Math.min(.82,rank*.135);
          const move=smooth((q-delay)/(lead?1.58:1.94));
          if(move<1){
            const [sz,sc]=src?resting(g,row,src,line,followAt(t,q,src.rank)):[z+dir*24,cross];
            z=mix(sz,z,move);
            cross=mix(sc,cross,move)+ev.turn*(lead?4:1.7)*sin(Math.PI*move);
            size=mix(src?src.size:size,size,move);
            opacity=mix(src?src.opacity:0,opacity,move);
            if(src) p=mix(src.p,p,move);
          }
          if(lead){
            // Step forward to cover the gap, then settle into the front line.
            const cover=move*(1-smooth((q-1.8)/1.86));
            z-=dir*(38+Math.abs(lane)*8)*cover;
            wake=move;
            advance=cover;
          }
        }else if(ev && lead){
          const sign=attack?1:-1;
          const approach=smooth((t+ev.windup+(attack ? .48:0))/(ev.windup+(attack ? .48:0)-.58));
          const retreat=smooth((q-.55)/3.08);
          advance=approach*(1-retreat);
          // Wind up, strike, give ground, reverse direction, recover.
          const guard=ev.ranged?32:attack?27:23;
          const contact=(narrow?7.45:6.85);
          let dist=guard;
          if(!ev.ranged){
            const first=contact-sign*ev.reach;
            const block=attack?15:31;
            dist=mix(guard,first,smooth((t+(attack ? .54:.34))/(attack ? .54:.34)));
            dist=mix(dist,block,easeOut(t/.63));
          }else{
            dist+=attack?4*sin(Math.PI*smooth((t+.86)/.89)):-9*smooth((t+.14)/.68);
          }
          const second=contact+sign*ev.reach;
          dist=mix(dist,second,smooth((q+.61)/.61));
          dist=mix(dist,6,easeOut(q/.61));
          z=mix(z,dir*dist,advance);
          const curve=ev.turn*sign*5.6*sin(Math.PI*approach);
          const dodge=ev.ranged&&!attack?ev.turn*9*smooth((t+.65)/.6)*(1-smooth(t/.56)):0;
          const slip=ev.turn*sign*4.5*sin(Math.PI*smooth(t/ev.counter));
          const recoil=ev.turn*sign*5*easeOut(q/.85);
          cross=mix(cross,line,advance)+curve+(dodge+slip+recoil)*advance;
        }
        const [x,y]=project(g,z,cross);
        const a=opacity*fade(x,y)*smooth((step/scale*.52-Math.abs(y-g.y))/(step/scale*.165))*(.93+.07*sin(angle*2+p))*(lead ? 1-.1*wake+.16*advance:1);
        if(a<.024)continue;
        if(lead){
          for(let j=1;j<=3;j++){
            const [tx,ty]=project(g,z+dir*(8+j*3),cross);
            box(tx,ty,j===1?1.75:1.2,a*wake*(.32-.075*j),palette[type]);
          }
        }
        digit(side?w-x:x,y,size,type,a);
      }
    }
    return (seconds,gain=1)=>{
      const time=fract(seconds/cycle+.059);
      angle=PI2*time;
      strength=gain;
      ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
      ctx.clearRect(0,0,w+2,h+2);
      for (const m of dust) {
        const x=m.x+cos(angle+m.phase)*6,y=m.y+sin(2*angle+m.phase)*5;
        const a=fade(x,y)*m.a*(.72+.28*sin(angle*2+m.phase));
        if(m.big){
          box(x,y,1,a); box(x-2,y,1,a);box(x+2,y,1,a);box(x,y-2,1,a);box(x,y+2,1,a);
        } else box(x,y,m.f>.8?2:1,a);
      }
      for(const g of groups){
        g.cx=g.x+Math.min(w*.045,8)*cos(angle+g.phase);
        g.cy=g.y+10*sin(angle+g.phase);
        for(const row of g.rows)duels(g,row,time*cycle);
      }
      ctx.globalAlpha=1;
    };
  }
  // Mirror coordinates on the right, keeping the glyphs upright.
  function mount({content=1280,top=60,strength=.85,speed=1,parent=document.body,host=null,sides=2}={}){
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const panes=(sides===1?[0]:[0,1]).map(i=>{
      const el=document.createElement('canvas');
      el.setAttribute('aria-hidden','true');
      el.style.cssText='position:'+(host?'absolute':'fixed')+';display:block;pointer-events:none;user-select:none;z-index:0;'+
       (i?'right':'left')+':0;top:'+(host?0:Number(top))+'px;';
      (host||parent).prepend(el);
      return el;
    });
    let seen=true,running=true,frame,resizeFrame,last=0,time=0,draw=[],dead=false;
    const paint=()=>draw.forEach(fn=>fn(time,Math.max(0,Math.min(1.6,strength))));
    function tick(now){
      if (!last) last=now;
      if (now-last>=1000/30-1){
        time+=Math.min(100,now-last)*.001*Math.min(2,Math.max(.25,speed));
        last=now;
        for(const i of [0,1]) bias[i]+=(goal[i]-bias[i])*.07;
        paint();
      }
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      last=0;
      if(!dead&&seen&&running&&strength>0&&!motion.matches&&!document.hidden&&draw.length) frame=requestAnimationFrame(tick);
    }
    function layout(){
      const width=host?host.clientWidth:document.documentElement.clientWidth;
      const w=Math.max(0,Math.floor((width-content)/panes.length));
      const h=host?host.clientHeight:window.innerHeight-top;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      draw=[];
      panes.forEach((el,i)=>{
        el.hidden=w<64||h<(host?120:230);
        el.style.display=el.hidden?'none':'block';
        if (el.hidden) {el.width=el.height=0;return;}
        el.width=Math.round(w*dpr); el.height=Math.round(h*dpr);
        el.style.width=w+'px'; el.style.height=h+'px';
        const ctx=el.getContext('2d');
        if(ctx) draw.push(makeField(ctx,w,h,i,dpr));
      });
      paint(); sync();
    }
    function resize(){ cancelAnimationFrame(resizeFrame); resizeFrame=requestAnimationFrame(layout); }
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    const watcher=host&&new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync();});
    if(host) watcher.observe(host);
    const repaint=()=>{if(!frame||!running||motion.matches){bias[0]=goal[0];bias[1]=goal[1];}paint();};
    live.add(repaint);
    layout();
    return {
      play(){running=true;sync();},pause(){running=false;sync();},
      setStrength(value){strength=Number(value);paint();sync();},
      setContent(value){content=Number(value);layout();},
      destroy(){
        dead=true;live.delete(repaint);if(watcher)watcher.disconnect();sync();cancelAnimationFrame(resizeFrame);
        window.removeEventListener('resize',resize);
        document.removeEventListener('visibilitychange',sync);
        motion.removeEventListener('change',sync);
        panes.forEach(el=>el.remove());draw=[];
      }
    };
  }
  if(typeof window==='undefined') { module.exports={makeField,cycle};return; }
  const tag=document.currentScript;
  const api=window.AuthwardBattle={
    mount,
    setColors(colors,dust){palette=colors;white=dust;live.forEach(fn=>fn());},
    setBias(next){goal[0]=next[0];goal[1]=next[1];live.forEach(fn=>fn());},
  };
  if(tag&&!tag.hasAttribute('data-manual')){
    const start=()=>{api.current=mount(tag.dataset);};
    if(document.body) start(); else document.addEventListener('DOMContentLoaded',start,{once:true});
  }
})();
