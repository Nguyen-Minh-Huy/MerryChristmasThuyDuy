// Khung cảnh tĩnh và tuyết động được vẽ riêng để giảm tải trên điện thoại.
(() => {
  const scene = document.querySelector('#village');
  const weather = document.querySelector('#snow');
  const ctx = scene.getContext('2d'), fx = weather.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let w, h, seed, flakes, stars, frame, last = 0;
  const lights = [];
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function dot(x,y,r,color,c=ctx) {
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  }
  function path(d,color) {
    ctx.fillStyle=color;ctx.fill(new Path2D(d));
  }
  function line(d,color,width=1) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(new Path2D(d));
  }
  function glow(x,y,r,col,c=ctx){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,'transparent');
    // Fade to the same hue to keep the edges luminous.
    if(col.startsWith('#'))g.addColorStop(.99,col.slice(0,7)+'00');
    dot(x,y,r,g,c);
  }
  function gradient(y,bottom,colors){
    const g=ctx.createLinearGradient(0,y,0,bottom);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function star(x,y,r,n=4,c=ctx){
    c.save(); c.translate(x,y); c.scale(n===4?.68:1,1);
    c.beginPath();
    for(let i=0;i<n*2;i++){
      const a=i*Math.PI/n, l=i%2?r*(n===4?.2:.5):r;
      c.lineTo(l*Math.sin(a),-l*Math.cos(a));
    }
    c.closePath(); c.fillStyle='#ffe7a3'; c.fill(); c.restore();
  }
  // Vẽ các dải cực quang một lần mỗi khi kích thước màn hình thay đổi.
  function aurora(){
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let j=0; j<2; j++){
      for(let x=0; x<w; x+=2){
        const u=x/w;
        const bottom=h*(.39 + j*.09 + .095*Math.cos(5*u+j) + .029*Math.sin(13*u+j*2));
        const depth=h*(.20+.065*Math.sin(u*10+j)+.024*Math.cos(u*35));
        const strength=(.22+.78*Math.pow(Math.abs(2*u-1),1.5))*(.93+.07*Math.cos(x*.4));
        ctx.globalAlpha=strength;
        ctx.fillStyle=gradient(bottom-depth,bottom+depth*.24,
          j ? ['#609dff00','#6371ff0d','#8179ff19','#9c8aff25','#7376ff00']
            : ['#48e4db00','#44ded615','#60eacf38','#56edde56','#49d9da00']);
        ctx.fillRect(x,bottom-depth,2,depth*1.24);
      }
    }
    ctx.restore();
  }
  function rememberLight(x,y,r){
    const m = ctx.getTransform();
    lights.push([(x*m.a+y*m.c+m.e)/ratio,(x*m.b+y*m.d+m.f)/ratio,r*Math.abs(m.a)/ratio,lights.length*2.39]);
  }
  let ratio = 1;
  function sky(){
    ctx.fillStyle=gradient(0,h,['#07132f','#0e2a52','#205281','#78a7c6','#f1bcb0']);
    ctx.fillRect(0,0,w,h);
    aurora();
    const small=w<620;
    for(let i=0;i<w*h/2700;i++){
      dot(w*rand(),rand()*h*.81,.34+rand()*.85,'rgba(255,251,216,'+(.32+rand()*.6)+')');
    }
    const r=Math.min(w*.054,h*.055,50), x=w*(small?.14:.19),y=h*(small?.105:.18);
    glow(x,y,4.8*r,'#ffd28532');glow(x,y,1.8*r,'#ffdc7b32');
    ctx.save();ctx.translate(x,y);ctx.rotate(-.48);ctx.scale(r,r);
    path('M.38-.94 A1 1 0 1 0 .76 .65 A.92 .92 0 0 1 .38-.94','#ffe9a4');
    ctx.restore();
    stars=[];
    for(const [u,v,s] of [[.07,.36,7],[.28,.25,10],[.35,.1,6],[.85,.15,10],[.91,.29,6],[.76,.33,8],[.63,.08,5],[.086,.54,5],[.93,.48,9],[.32,.48,5],[.69,.57,8],[.22,.62,6],[.975,.075,5]]){
      if(small&&v>.16&&u>.12&&u<.88)continue;
      glow(u*w,v*h,s*2.4,'#ffcf663f');
      stars.push([u*w,v*h,s,rand()*6]);
    }
  }
  function hill(top,curve,fill){
    ctx.beginPath();ctx.moveTo(0,h);
    for(let x=0;x<=w+4;x+=4)ctx.lineTo(x,top+curve(x/w));
    ctx.lineTo(w,h);ctx.fillStyle=fill;ctx.fill();
  }
  function pine(x,y,height,lit=false){
    ctx.save();ctx.translate(x,y);ctx.scale(height/200,height/200);
    path('M-5 0L0-130L6 0Z','#233652');
    for(let k=4;k>=0;k--){
      const t=-198+k*30, a=25+k*9, b=53+k*4;
      ctx.save();ctx.translate(0,t);ctx.scale(a/50,b/60);
      path('M0 0 Q-17 35-52 53 Q-43 57-32 54 L-37 60 Q-22 60-13 56 Q-3 62 12 57 Q25 62 38 59 L32 54 Q42 56 52 52 Q20 38 0 0',gradient(0,60,['#386884','#103f5a','#092b48']));
      path('M0 -6 C-7 1-5 15-23 26 Q-37 37-31 37 Q-42 41-47 48 Q-46 52-37 50 Q-31 46-26 46 Q-20 51-13 47 Q-4 42 0 44 Q9 51 17 48 Q18 45 26 45 Q42 51 47 48 Q30 37 28 29 Q7 15 0-6',gradient(-2,50,['#f8faff','#bcdcef','#609ac1']));
      path('M0-6 Q-5 19-28 31 L-22 30 Q-27 37-44 46 Q-32 39-28 41 Q-12 36-4 29 Q-10 40-12 41 Q2 38 9 26 Q3 14 0-6','#ebf8ffbf');
      if(lit){
        line('M-46 51Q-4 68 43 43','#d99546',1);
        for(let j=0;j<5+k;j++){
          const p=(j+.5)/(5+k), u=-46+89*p, v=51+34*p-42*p*p;
          rememberLight(u,v,6);glow(u,v,10,'#ffac39ba'); dot(u,v,2.1,'#fff7ac');
          if((j+k)%3===0)dot(u+2,v+4,2.8,'#fa4b48');
        }
      }
      ctx.restore();
    }
    if(lit){rememberLight(0,-201,24);glow(0,-201,29,'#ffbb4ca1');star(0,-201,13,5)}
    ctx.restore();
  }
  function windowLight(x,y,width,height){
    ctx.fillStyle='#642f2c';ctx.fillRect(x-2,y-2,width+4,height+4);
    ctx.fillStyle=gradient(y,y+height,['#ffc258','#fff7b0']);
    ctx.fillRect(x,y,width,height);
    ctx.fillStyle='#9c4f2d';ctx.fillRect(x+width*.45,y,1.8,height);ctx.fillRect(x,y+.44*height,width,1.7);
    glow(x+width/2,y+height/2,30,'#ffb62c75');
    ctx.fillStyle='#dbf3ff';ctx.fillRect(x-3,y+height+1,width+6,3);
  }
  function cabin(x,y,width){
    ctx.save();ctx.translate(x,y);ctx.scale(width/200,width/200);
    for(let j=0;j<15;j++)glow(43-j*4+6*Math.cos(j*.64),-139-j*5,10+j*1.14,'#e4f0ff17');
    path('M32-86V-134H54V-86Z','#844343');
    path('M27-132Q23-143 40-142Q59-145 59-132Z','#e4f4ff');
    path('M-84 0V-68L-33-121L19-66V0Z','#be5a36');
    path('M19 0V-66H87V0Z','#793638');
    for(let i=-58;i<0;i+=8)line('M-84 '+i+'h171','#5f30384f',1.7);
    path('M-34-126L49-126L103-63H19Z','#213658');
    path('M-31-130Q-4-136 25-131Q53-133 60-123L104-69Q109-59 97-62L25-67Z',gradient(-128,-62,['#fffaff','#a5c8ed']));
    path('M-98-60L-35-132L28-61L18-56L-34-114L-90-54Z','#76373b');
    line('M-97-64L-35-132L25-65L101-65','#f4fcff',10);
    for(let j=0;j<14;j++){
      const u=-93+j*14,v=j<9?-60-1.1*(59-Math.abs(u+34)):-59;
      dot(u,v,2,'#ffda75');glow(u,v,7,'#ffb23289');
    }
    windowLight(-44,-89,18,18);windowLight(-70,-50,22,28);windowLight(39,-48,27,25);
    path('M-25 0V-41Q-12-55 1-41V0Z','#49263a');
    dot(-6,-20,1.9,'#ffce71');dot(-12,-29,8,'#1a554a');dot(-12,-29,4,'#442839');dot(-12,-35,3,'#e74545');
    path('M-106 2Q-88-10-47-4Q-25-6-16-1Q36-2 58-7Q97-9 109 2Z','#e5f3ff');
    ctx.restore();
  }
  function landscape(){
    const mobile=w/h<.9, size=Math.min(h,w*1.55), amp=mobile?.62:1;
    for(let i=0;i<3;i++){
      const top=h*(.714+i*.046+(mobile?.039:0));
      const curve=u=>amp*h*(.045*Math.sin(u*7.7+.4+i*2.3)+.018*Math.cos(u*15+i));
      hill(top,curve,['#5986ab','#416f98','#2b557e'][i]);
      for(let x=0;x<w;x+=3+rand()*6){
        const y=top+curve(x/w),s=size*(.012+rand()*.046)*(1+i*.25);
        path('M'+x+' '+(y-s)+'l'+s*.31+' '+(s+4)+'h-'+s*.62+'Z',['#5986ab','#416f98','#2b557e'][i]);
      }
    }
    const ground=u=>h*(mobile?.88:.83)+size*(.018*Math.sin(u*12)+.034*Math.sin(u*4-1.2));
    hill(0,ground,gradient(h*.78,h,['#fcfaff','#b4d6f2','#6e9fce']));
    const houseX=mobile?.186:.192, treeX=mobile?.851:.828;
    for(const [u,s] of [[.02,.32],[.08,.232],[.29,.16],[.34,.104],[.389,.071],[.644,.075],[.72,.16],[.94,.29],[.998,.4]]){
      pine(w*u,ground(u)+5,size*s*(mobile?.76:1));
    }
    cabin(w*houseX,ground(houseX)+8,Math.min(w*.285,size*.27));
    pine(w*treeX,ground(treeX)+12,Math.min(w*.375,size*.445),true);
    hill(h*.90,u=>size*(mobile?.012:.035)*Math.sin(u*6+3.4),gradient(h*.88,h,['#ddecff','#8dbbe3']));
    hill(h*.97,u=>size*.04*Math.sin(u*6-1),gradient(h*.92,h,['#f4faff','#bedbf2']));
    for (const [u,s] of [[.03,.225],[.10,.122],[.92,.136],[.988,.25]])pine(w*u,h*1.026,size*s);
  }
  function shootingStar(time){
    const cycle = Math.floor(time/6500);
    const progress = ((time%6500)-750)/1380;
    if(progress < 0 || progress > 1) return;
    const start = cycle%2 ? .52 : .99;
    const distance = Math.min(w*.52,h*.65);
    const x = w*start - distance*progress;
    const y = h*(cycle%2 ? .02 : .035) + distance*progress*.48;
    const length = distance*.32;
    fx.save();
    fx.translate(x,y);
    fx.rotate(-.448);
    fx.globalAlpha=Math.sin(Math.PI*progress);
    const trail=fx.createLinearGradient(0,0,length,0);
    trail.addColorStop(0,'#fff3b9'); trail.addColorStop(1,'#ffeab000');
    fx.fillStyle=trail; fx.beginPath();
    fx.moveTo(0,-1.25);fx.lineTo(length,0);fx.lineTo(0,1.25);fx.fill();
    glow(0,0,13,'#ffd07f99',fx); star(0,0,5,4,fx);
    fx.restore();
  }
  function animate(time){
    if(!reduced.matches)frame=requestAnimationFrame(animate);
    if(time-last<30&&time>0)return;
    last=time;
    fx.clearRect(0,0,w,h);
    if(!reduced.matches){
      shootingStar(time);
      for(const [x,y,r,phase] of lights){
        const strength=(1+Math.sin(.0028*time+phase))*.5;
        fx.globalAlpha=strength;
        glow(x,y,r*(.9+strength),'#ffe580ed',fx);
        if(strength>.85) star(x,y,r*.68,4,fx);
      }
    }
    for(const [x,y,r,phase] of stars){
      fx.globalAlpha=.8+.2*Math.sin(time*.002+phase);
      star(x,y,r*(.85+.18*Math.cos(time*.0017+phase)),4,fx);
    }
    for(const [x,y,r,s,a] of flakes){
      fx.globalAlpha=a;
      dot((x+Math.sin(time*.00065+y)*s+24)%(w+48)-24,(y+time*.001*s)%(h+10)-5,r,'#fff',fx);
    }
    fx.globalAlpha=1;
  }
  function draw(){
    cancelAnimationFrame(frame);
    w=scene.clientWidth; h=scene.clientHeight;seed=1224;
    lights.length=0;
    ratio=Math.min(devicePixelRatio||1,2);
    for(const c of [scene,weather]){
      c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
      c.getContext('2d').scale(ratio,ratio);
    }
    ctx.lineCap=ctx.lineJoin='round';
    sky();landscape();
    flakes=Array.from({length:Math.min(210,Math.max(55,w*h/5800))},()=>{
      const r=.5+rand()**2*2.3;
      return [rand()*(w+48),rand()*(h+10),r,10+8*r+rand()*12,.25+rand()*.64];
    });
    last=0;animate(0);
  }
  new ResizeObserver(draw).observe(scene);
  reduced.addEventListener('change',draw);
  draw();
})();
