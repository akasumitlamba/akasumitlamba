// The two canvases share the illustration's own coordinates at every viewport size.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sky = document.querySelector('.sky');
  const [base, overlay] = sky.querySelectorAll('canvas');
  const bg = base.getContext('2d'), fx = overlay.getContext('2d');
  const windows = sky.querySelector('.windows');
  const clock = document.querySelector('#theme');
  const isNight = () => Number(document.body.classList.contains('night'));
  let phase = isNight(), visible = true, frame, last = 0, ready = false;
  const art = ['day','night'].map(name => {
    const img = new Image();
    img.src = 'assets/' + name + '.png';
    return img;
  });
  const clamp = n => Math.min(1,Math.max(0,n));
  const ease = n => {const x=clamp(n); return x*x*(3-2*x)};
  // Cover the stationary discs with nearby strips of the same sky during twilight.
  function skyPlate(img,x,y) {
    const plate=document.createElement('canvas');
    plate.width=1774; plate.height=887;
    const c=plate.getContext('2d');
    c.drawImage(img,0,0);
    for(let i=-68;i<=68;i++){
      const blend=ease((i+68)/136);
      const a=1-ease((Math.abs(i)-37)/31);
      c.globalAlpha=a;
      c.drawImage(img,x-85+Math.floor(i/5),y-66,1,129,x+i,y-66,1,129);
      c.globalAlpha=a*blend;
      c.drawImage(img,x+82+Math.floor(i/5),y-66,1,129,x+i,y-66,1,129);
    }
    // Restore distant roofs and softly blend the ends of the cloud bands.
    for(let row=y-66;row<y+63;row++){
      c.globalAlpha=Math.max(ease((Math.abs(row-y)-36)/25),ease((row-643)/9));
      c.drawImage(img,x-70,row,140,1,x-70,row,140,1);
    }
    return plate;
  }
  let plates;
  function orbit(n,drop,opacity) {
    if(opacity<=0) return;
    const x=n?1151:1160, y=n?578:610;
    const dx=x+(n?-34:35)*drop, dy=y+(n?112:80)*drop;
    bg.save();
    bg.beginPath();
    bg.moveTo(1000,480);bg.lineTo(1280,480);bg.lineTo(1280,654);
    for(let i=1280;i>=1000;i-=4)bg.lineTo(i,655+Math.round(2*Math.sin(i*.15)+3*Math.sin(i*.032)));
    bg.closePath();bg.clip();
    bg.globalAlpha=opacity;
    const halo=bg.createRadialGradient(dx,dy,20,dx,dy,85);
    halo.addColorStop(0,n?'#ffdda880':'#ffbe37a0');halo.addColorStop(1,'#ffb84b00');
    bg.fillStyle=halo;bg.fillRect(dx-85,dy-85,170,170);
    bg.beginPath();bg.arc(dx,dy,33,0,Math.PI*2);bg.clip();
    bg.drawImage(art[n],x-34,y-34,68,68,dx-34,dy-34,68,68);
    bg.restore();
  }
  function twilight(p) {
    windows.style.opacity=1-ease((p-.47)/.3);
    const mix=ease((p-.12)/.76);
    bg.globalAlpha=1;bg.drawImage(plates[0],0,0);
    bg.globalAlpha=mix;bg.drawImage(plates[1],0,0);
    bg.globalAlpha=Math.sin(Math.PI*p)*.24;
    bg.fillStyle='#9d4785';bg.fillRect(0,0,1774,887);
    bg.globalAlpha=1;
    orbit(0,ease(p/.48),1-ease((p-.28)/.19));
    orbit(1,ease((1-p)/.49),ease((p-.52)/.2));
    // Feather back to the exact resting illustration at either end.
    bg.globalAlpha=1-ease(Math.min(p,1-p)/.16);
    bg.drawImage(art[p>.5?1:0],0,0);bg.globalAlpha=1;
  }
  const stars=Array.from({length:62},(_,i)=>[Math.floor(1774*((i*.618)%1)),Math.floor(338*((i*.391)%1))]);
  function life(t,p) {
    fx.clearRect(0,0,1774,350);
    fx.clearRect(1325,465,330,160);
    fx.clearRect(80,680,1160,140);
    fx.save();
    fx.fillStyle='#fffce0';
    stars.forEach(([x,y],i)=>{
      if(x>1250&&y>120)return;
      const light=Math.sin(t*1.7+i*3.1);
      fx.globalAlpha=p*light**8*.88;
      fx.fillRect(x-1,y-1,3,3);
      if(i%4===0){fx.fillRect(x-4,y,9,1);fx.fillRect(x,y-4,1,9)}
    });
    const streak=(t%14)-4;
    if(streak>0&&streak<1.4){
      for(let i=0;i<34;i++){
        fx.globalAlpha=p*Math.sin(streak/1.4*Math.PI)*(1-i/34);
        fx.fillRect(Math.floor(1310-streak*300+i*2),Math.floor(65+streak*105-i*.7),3,2);
      }
    }
    fx.restore();
    // Lines of code type and scroll in the perspective of the laptop display.
    fx.save();fx.transform(1,0,.43,1,1340,481);
    fx.beginPath();fx.moveTo(0,0);fx.lineTo(58,0);fx.lineTo(58,30);fx.lineTo(40,31);fx.lineTo(24,45);fx.lineTo(0,45);fx.closePath();fx.clip();
    fx.fillStyle='rgba(55,93,180,'+(.13+.07*Math.sin(t*2))+')';fx.fillRect(0,0,60,48);
    const line=Math.floor(t*1.4);
    for(let i=0;i<7;i++){
      const id=line+i;
      const x=4+(id%3)*4,y=5+5*i;
      fx.fillStyle=['#fff2a8','#b5ffff','#ffc9e1'][id%3];
      fx.globalAlpha=.77;
      const length=10+(id*13)%25;
      fx.fillRect(x,y,i===6?Math.floor(length*((t*1.4)%1)):length,2);
    }
    fx.restore();
    // Blink over the painted eye. The curled tail is part of the artwork.
    fx.save();
    if(t%5.3<.16||t%19<.13){
      fx.fillStyle=p>.5?'#dcc8da':'#fff1df';fx.fillRect(1547,538,6,7);
      fx.fillStyle='#512849';fx.fillRect(1547,542,5,1.6);
    }
    fx.restore();
    // Pinpricks of light in the city below.
    for(let i=0;i<25;i++){
      const x=100+(i*113)%1110,y=695+(i*43)%103;
      fx.globalAlpha=ease((p-.56)/.3)*Math.pow(Math.sin(t*.8+i),12);
      fx.fillStyle='#ffe69a';fx.fillRect(x,y,4,3);
    }
    fx.globalAlpha=1;
  }
  function tick(now){
    frame=0;
    if(!ready||reduced.matches||!visible)return;
    const delta=now-last;
    if(delta>=32){
      const target=isNight();
      if(target!==phase){
        phase+=Math.sign(target-phase)*Math.min(Math.abs(target-phase),Math.min(delta,75)/1400);
        twilight(phase);
      }
      life(now/1000,phase);
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function resume(){
    if(frame)cancelAnimationFrame(frame);
    if(!visible||reduced.matches){
      phase=isNight();windows.style.opacity=1-phase;bg.clearRect(0,0,1774,887);fx.clearRect(0,0,1774,887);
    }else{last=performance.now();frame=requestAnimationFrame(tick)}
  }
  reduced.addEventListener('change',resume);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(sky);
  clock.addEventListener('click',()=>{if(!visible||reduced.matches)resume()});
  Promise.all(art.map(img=>img.decode())).then(()=>{
    plates=[skyPlate(art[0],1160,610),skyPlate(art[1],1151,578)];
    ready=true;resume();
  }).catch(()=>{ /* CSS retains both themes if canvas images are unavailable. */ });
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.remove('waiting');reveal.unobserve(e.target)}
  }),{rootMargin:'0px 0px 35px'});
  document.querySelectorAll('.features > *').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight){el.classList.add('waiting');reveal.observe(el)}
  });
})();
