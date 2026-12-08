// Scroll-driven exploded home illustration for PROPSURE. Drawn in canvas to stay lightweight.
(()=>{
  const canvas=document.getElementById('property-scene'); if(!canvas)return;
  const ctx=canvas.getContext('2d'); let w=0,h=0,dpr=1,raf=0,t=0,scrollProgress=0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero=document.querySelector('.hero');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function poly(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
  function line(points,color,width=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
  function ellipse(x,y,rx,ry,color,stroke){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
  function layer(y){ctx.save();ctx.translate(0,y)}
  function endLayer(){ctx.restore()}
  function draw(){
    const sx=w/600,sy=h/520;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w/dpr,h/dpr);ctx.save();ctx.scale(sx,sy);
    const p=scrollProgress, idle=reduced?0:Math.sin(t/42)*1.5;
    // Cream/sage palette from the existing PROPSURE site.
    ctx.fillStyle='#e9ebe2';ctx.fillRect(0,0,600,520);
    // quiet editorial background shapes
    ctx.fillStyle='#dfe5d9';ctx.beginPath();ctx.arc(475,90,68,0,Math.PI*2);ctx.fill();
    poly([[0,372],[212,294],[600,356],[600,520],[0,520]],'#d5dfd0');
    poly([[0,425],[270,340],[600,415],[600,520],[0,520]],'#c4d2bf');
    // fine ground grid
    ctx.globalAlpha=.35;for(let i=0;i<9;i++)line([[0,432+i*12],[600,432+i*12]],'#f8f8f0',1);ctx.globalAlpha=1;
    // thin orbit path, with moving point tied to scroll
    ctx.beginPath();ctx.ellipse(320,335,220,72,-.03,0,Math.PI*2);ctx.strokeStyle='#8ca28c';ctx.lineWidth=1;ctx.stroke();
    const a=-2.4+p*4.8;ellipse(320+220*Math.cos(a),335+72*Math.sin(a),4,4,'#e86c42');
    // soft shadow and base plot
    ellipse(319,407,192,27,'#8da18a55');
    poly([[104,351],[309,260],[520,351],[317,449]],'#edf0e7','#b7c6b4');
    poly([[104,351],[317,449],[317,466],[104,369]],'#b7c9b3');
    poly([[317,449],[520,351],[520,369],[317,466]],'#9eb49a');
    // ground-floor walls, subtly separate from foundation as scroll progresses
    layer(-p*9+idle*.3);
    poly([[166,252],[338,171],[489,244],[315,329]],'#fbfaf4','#aebcac');
    poly([[166,252],[315,329],[315,412],[166,334]],'#d2dbce','#aebcac');
    poly([[315,329],[489,244],[489,326],[315,412]],'#e4e9df','#aebcac');
    // lower windows
    poly([[190,271],[250,301],[250,345],[190,315]],'#819a8c');poly([[196,276],[244,301],[244,337],[196,313]],'#d3e0d2');line([[220,288],[220,325]],'#91a792',2);
    poly([[358,318],[420,288],[420,334],[358,364]],'#829b8b');poly([[364,319],[414,295],[414,329],[364,353]],'#c8d9c7');line([[389,307],[389,341]],'#8da28d',2);
    // front door
    poly([[278,347],[313,365],[313,411],[278,393]],'#526c59');poly([[285,353],[307,365],[307,400],[285,389]],'#9db29a');ellipse(302,379,2,2,'#e86c42');
    endLayer();
    // floating second-floor slab
    layer(-p*31+idle*.5);
    poly([[156,239],[337,154],[501,233],[319,321]],'#fffdf7','#a8b9a5');
    poly([[156,239],[319,321],[319,332],[156,250]],'#b9cbb6');poly([[319,321],[501,233],[501,245],[319,332]],'#9fb59c');
    endLayer();
    // upper storey shell, with an increasing gap on scroll
    layer(-p*53+idle);
    poly([[183,207],[338,132],[474,198],[318,274]],'#fdfbf4','#a8b9a5');
    poly([[183,207],[318,274],[318,321],[183,254]],'#d6dfd1','#a8b9a5');
    poly([[318,274],[474,198],[474,244],[318,321]],'#e7ebe2','#a8b9a5');
    // large glazed windows
    poly([[346,185],[431,226],[431,264],[346,223]],'#789486');poly([[352,189],[425,225],[425,256],[352,221]],'#c8d9c8');line([[388,207],[388,239]],'#91a792',2);line([[352,205],[425,241]],'#91a792',2);
    poly([[205,218],[264,247],[264,283],[205,254]],'#819b8b');poly([[211,223],[258,247],[258,276],[211,253]],'#d2dfd1');line([[234,235],[234,264]],'#91a792',2);
    endLayer();
    // roof floats highest; moves up and slightly outward as user scrolls
    layer(-p*83+idle*1.2);
    poly([[160,203],[337,115],[499,193],[477,205],[337,138],[182,215]],'#536b56','#425946');
    poly([[160,203],[182,215],[337,138],[337,115]],'#70866c','#425946');
    poly([[337,115],[499,193],[477,205],[337,138]],'#3d5745','#425946');
    // roof ridge highlight
    line([[182,215],[337,138],[477,205]],'#93a78d',1.2);
    endLayer();
    // small clean labels appear as the model separates
    const labelAlpha=clamp((p-.12)*3,0,1);ctx.globalAlpha=labelAlpha;
    line([[464,148-p*60],[500,128-p*60],[548,128-p*60]],'#718a70',1);
    ellipse(464,148-p*60,3,3,'#e86c42');
    ctx.fillStyle='#fffef9';ctx.fillRect(477,108-p*60,105,34);
    ctx.strokeStyle='#cbd5c6';ctx.strokeRect(477,108-p*60,105,34);
    ctx.fillStyle='#263a2e';ctx.font='600 9px DM Sans, sans-serif';ctx.fillText('PROPERTY CHECK',484,121-p*60);
    ctx.fillStyle='#6d7b6f';ctx.font='9px DM Sans, sans-serif';ctx.fillText(p>.52?'LAYERS REVEALED':'REPORT READY',484,133-p*60);
    ctx.globalAlpha=1;
    // little tree silhouettes to anchor the house in a real place
    for(let i=0;i<5;i++){const x=83+i*17,y=380-i*2;ellipse(x,y,10,16,'#6c8969');ellipse(x+5,y-8,8,12,'#8ba487')}
    for(let i=0;i<4;i++){const x=480+i*13,y=348+i*3;ellipse(x,y,12,18,'#688565');ellipse(x+5,y-8,8,12,'#91a98a')}
    // scroll hint is intentionally restrained
    ctx.fillStyle='#536b56';ctx.font='600 9px DM Sans, sans-serif';ctx.fillText(p>.45?'EXPLODED VIEW':'SCROLL TO EXPLORE',24,32);
    line([[24,42],[65,42]],'#e86c42',1.5);
    ctx.restore();if(!reduced){t++;raf=requestAnimationFrame(draw)}
  }
  function updateScroll(){if(!hero)return;const r=hero.getBoundingClientRect();const travelled=clamp(-r.top,0,520);scrollProgress=travelled/520;if(!reduced){cancelAnimationFrame(raf);draw()}}
  function resize(){const rect=canvas.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);w=rect.width*dpr;h=rect.height*dpr;canvas.width=w;canvas.height=h;draw()}
  const ro=new ResizeObserver(resize);ro.observe(canvas);window.addEventListener('scroll',updateScroll,{passive:true});window.addEventListener('resize',updateScroll);window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);ro.disconnect()});updateScroll();
})();
