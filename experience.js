"use strict";
// 只在当前页面生效。尊重设备的减少动态效果设置。
const motion = { reduced:false, petals:true };
function setupMotion() {
  const system = matchMedia("(prefers-reduced-motion: reduce)");
  const petals = $("#petals"), reduce = $("#reduce");
  petals.checked = features.effects;
  reduce.checked = features.reducedMotion;
  function apply() {
    motion.reduced = system.matches || reduce.checked;
    motion.petals = petals.checked && !motion.reduced;
    reduce.disabled = system.matches;
    petals.disabled = motion.reduced;
    document.documentElement.classList.toggle("quiet", motion.reduced);
    for (const container of all(".magic")) {
      container.replaceChildren();
      if (!motion.petals) continue;
      const count = innerWidth < 720 ? 10 : 19;
      for (let i=0; i<count; i++) {
        const node = append(container,"i");
        node.className = i%3===0 ? "glint" : (i%5===0 ? "tiny" : "petal");
        node.style.left = (i*99/count + Math.random()*3) + "%";
        node.style.top = node.className==="glint" ? Math.random()*95+"%" : "-22px";
        node.style.fontSize = (9 + Math.random()*10) + "px";
        node.style.animationDuration = (node.className==="glint" ? 3+Math.random()*3 : 11+Math.random()*11) + "s";
        node.style.animationDelay = -Math.random()*20 + "s";
      }
    }
    document.dispatchEvent(new Event("motionchange"));
  }
  system.addEventListener("change", apply);
  petals.onchange = reduce.onchange = apply;
  apply();
  const panels = [[$("#music"),$("#player")],[$("#effects"),$("#motion")]];
  function toggle(selected) {
    for (const [trigger,panel] of panels) {
      panel.hidden = trigger !== selected || !panel.hidden;
      trigger.setAttribute("aria-expanded",String(!panel.hidden));
    }
  }
  document.addEventListener("click",event => {
    if (!event.composedPath().some(el=>el.classList?.contains("popover"))) toggle(event.target.closest(".tools button"));
  });
  document.addEventListener("keydown",e => { if (e.key==="Escape") toggle(null); });
  new IntersectionObserver(([item]) => {
    $("#home .magic").classList.toggle("asleep",!item.isIntersecting);
  }).observe($("#home"));
}

function setupWelcome() {
  const welcome = $("#welcome"), intro = $("#invitation"), unlock = $("#unlock");
  const words = data.welcome;
  const needsCode = features.unlock && typeof data.password==="string" && /^\d{4}$/.test(data.password);
  if (features.unlock && !needsCode) warn("请在 config.js 中设置四位数字密码。");
  if (!features.intro && !needsCode) return;
  const behind = all("header,main,footer");
  behind.forEach(el => el.inert=true);
  welcome.hidden = false;
  document.body.classList.add("waiting");
  $(".ornament span").textContent = words.subtitle;
  $("#inviteTitle").textContent = words.heading;
  $(".prompt").textContent = words.prompt;
  $(".couple").append(data.names[0],icon("heart"),data.names[1]);
  $(".card").textContent = "致 " + data.names[1];
  $("#skip span").textContent = data.labels.skip;
  $("#unlockTitle").textContent = words.unlockTitle;
  $("#hint").textContent = words.hint;
  const slots = all("#code span"), keys = $("#keys");
  let code = "", timer, entered = false;
  function enter() {
    if (entered) return;
    entered = true;
    clearTimeout(timer);
    document.removeEventListener("keydown",keyboard);
    welcome.classList.add("leaving");
    setTimeout(() => {
      welcome.hidden = true;
      document.body.classList.remove("waiting");
      $("#welcome .magic").replaceChildren();
      behind.forEach(el => el.inert=false);
      $("main").setAttribute("tabindex","-1");
      $("main").focus({preventScroll:true});
      document.dispatchEvent(new Event("entered"));
    }, motion.reduced ? 0 : 420);
  }
  function openCode() {
    clearTimeout(timer);
    if (!needsCode) return enter();
    intro.hidden = $("#skip").hidden = true;
    unlock.hidden = false;
    welcome.setAttribute("aria-labelledby","unlockTitle");
    $("#keys button").focus({preventScroll:true});
  }
  function press(value) {
    if (unlock.hidden || entered || code.length===4) return;
    $("#mistake").textContent="";
    $("#code").classList.remove("wrong");
    if (value==="清空") code="";
    else if (value==="删除") code=code.slice(0,-1);
    else code+=value;
    slots.forEach((slot,i) => slot.textContent=code[i] || "");
    if (code.length!==4) return;
    if (code===data.password) {
      $("#code").classList.add("right");
      enter();
    } else {
      $("#mistake").textContent=words.error;
      $("#code").classList.add("wrong");
      code="";
      clearTimeout(timer);
      timer=setTimeout(() => {
        if (!code) slots.forEach(slot=>slot.textContent="");
      },450);
    }
  }
  for (const digit of [..."123456789","清空","0","删除"]) {
    const key=append(keys,"button",digit);
    key.onclick=()=>press(digit);
  }
  function keyboard(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key==="Backspace") { e.preventDefault(); press("删除"); }
    else if (e.key==="Escape" && !intro.hidden) openCode();
  }
  document.addEventListener("keydown",keyboard);
  $("#skip").onclick = openCode;
  $("#invite").onclick = () => {
    if (motion.reduced) return openCode();
    $("#invite").disabled = true;
    intro.classList.add("opening");
    timer=setTimeout(openCode,1450);
  };
  if (!features.intro) openCode();
  else $("#invite").focus({preventScroll:true});
}
// 三段原创旋律。音高用 MIDI 音符编号表示，0 表示休止。
const scores = {
  sakura:{ beat:430, bass:[48,52,53,50,45,48,43,47],
    notes:[76,79,83,86,83,79,74,0,72,76,79,83,81,79,76,0,69,72,76,79,83,81,76,72,67,71,74,79,78,74,71,0] },
  sunset:{ beat:370, bass:[50,45,47,43,50,42,43,45],
    notes:[66,69,74,76,73,69,64,0,66,71,73,74,79,78,74,0,78,74,69,66,61,66,69,73,71,67,62,67,69,73,76,0] },
  moon:{ beat:535, bass:[53,48,50,46,43,45,46,48],
    notes:[69,72,76,0,79,76,72,67,65,69,74,0,72,70,65,0,67,70,74,77,76,72,69,0,65,70,74,72,67,64,60,0] }
};
function setupMusic() {
  const {tracks,volume} = data.music;
  if (!features.music || !tracks.length) { $("#music").hidden=true; return; }
  const listen=$("#listen"), range=$("#volume"), file=new Audio();
  let context, master, interval, i=0, step=0, playing=false, busy=false;
  range.value=volume;
  function setVolume() {
    const level=Number(range.value)/100;
    $("#player output").textContent=range.value+"%";
    file.volume=level;
    if (master) master.gain.setTargetAtTime(level,context.currentTime,.025);
  }
  range.oninput=setVolume;
  function tone(note,level,duration) {
    const now=context.currentTime, base=440*2**((note-69)/12);
    for (const harmonic of [1,2,3]) {
      const wave=context.createOscillator(), env=context.createGain();
      wave.frequency.value=base*harmonic;
      env.gain.setValueAtTime(0,now);
      env.gain.linearRampToValueAtTime(level/harmonic**3,now+.018);
      env.gain.exponentialRampToValueAtTime(.00001,now+duration/harmonic);
      wave.connect(env).connect(master);
      wave.start(now);
      wave.stop(now+duration/harmonic+.03);
    }
  }
  function tick() {
    const score=scores[tracks[i].melody];
    if (step%4===0) tone(score.bass[step/4],.18,2.6);
    if (step%4===2) tone(score.bass[Math.floor(step/4)]+7,.055,1.6);
    if (score.notes[step]) tone(score.notes[step],.125,2.15);
    step=(step+1)%score.notes.length;
  }
  function render(message) {
    $("#song").textContent=tracks[i].title;
    $("#playing").textContent=message || (playing ? "正在播放" : "已暂停");
    $("#music").classList.toggle("playing",playing);
    listen.setAttribute("aria-label",playing ? "暂停" : "播放");
    listen.replaceChildren(icon(playing ? "pause" : "play"));
  }
  async function update(change=0) {
    if (busy) return;
    busy=true;
    const start=change ? playing : !playing;
    clearInterval(interval);
    file.pause();
    try {
      if (change) {
        if (context) { context.close(); context=master=null; }
        step=0;
        i=(i+change+tracks.length)%tracks.length;
        file.removeAttribute("src");
        file.load();
      }
      const track=tracks[i];
      if (start && track.file) {
        if (!file.getAttribute("src")) file.src=track.file;
        await file.play();
      } else if (start) {
        if (!context) {
          context=new AudioContext();
          master=context.createGain();
          master.connect(context.destination);
          setVolume();
        }
        await context.resume();
        tick();
        interval=setInterval(tick,scores[track.melody].beat);
      } else if (context) await context.suspend();
      playing=start;
      render();
    } catch {
      playing=false;
      render("播放失败，请检查曲目或浏览器声音设置");
    } finally { busy=false; }
  }
  file.loop=true;
  listen.onclick=()=>update();
  $("#back").onclick=()=>update(-1);
  $("#forward").onclick=()=>update(1);
  setVolume();
  render("点击播放");
}

// 独立的画布只在表演期间工作，保留页面滑动和按钮点击。
function setupFireworks() {
  const sky=$("#sky"), button=$("#fire"), canvas=$("#sky canvas");
  button.hidden=!features.fireworks;
  if (button.hidden) return;
  const ctx=canvas.getContext("2d");
  let frame, end, width, height, stars=[], rockets=[], last, next, count;
  function resize() {
    const dpr=Math.min(1.6,window.devicePixelRatio || 1);
    width=innerWidth; height=innerHeight;
    canvas.width=width*dpr; canvas.height=height*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function burst(x,y,heart,scale) {
    const n=width<650 ? 56 : 104;
    const hue=[344,39,317,18,355][count++%5];
    for (let j=0;j<n;j++) {
      const a=j*2*Math.PI/n;
      const speed=scale*(.43+Math.random()*.86);
      const vx=heart ? scale*Math.sin(a)**3 : Math.cos(a)*speed;
      const vy=heart ? -scale*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16 : Math.sin(a)*speed;
      stars.push({x,y,vx,vy,life:1,decay:.52+Math.random()*.34,
        color:"hsl("+ (hue+Math.random()*14) +" 100% "+(68+Math.random()*25)+"%)",heart:heart && j%5===0});
    }
  }
  function draw(now) {
    const dt=Math.min(.045,(now-last)/1000);
    last=now;
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation="lighter";
    if (now>=next && !motion.reduced) {
      const heart=(count%3===0);
      rockets.push({x:width*(heart ? .5 : .16+.68*Math.random()), y:height, to:height*(.28+.24*Math.random()),heart});
      next=now+(heart ? 1300 : 750);
    }
    rockets=rockets.filter(r=>{
      r.y-=dt*height*1.28;
      const trail=ctx.createLinearGradient(0,r.y,0,r.y+75);
      trail.addColorStop(0,"#fff6cf");trail.addColorStop(1,"transparent");
      ctx.fillStyle=trail;ctx.fillRect(r.x,r.y,2,75);
      if (r.y>r.to) return true;
      burst(r.x,r.y,r.heart,Math.min(width*.44,height*.34,300));
      return false;
    });
    ctx.font="16px Georgia";
    stars=stars.filter(s=>{
      s.life-=dt*s.decay;
      if (s.life<=0) return false;
      ctx.globalAlpha=Math.min(1,s.life*1.65);
      if (s.heart || s.life>.8) {
        ctx.fillStyle=s.color;
        ctx.globalAlpha*=.12;
        ctx.beginPath();ctx.arc(s.x,s.y,s.heart?11:6,0,Math.PI*2);ctx.fill();
        ctx.globalAlpha=Math.min(1,s.life*1.65);
      }
      ctx.strokeStyle=ctx.fillStyle=s.color;
      ctx.beginPath();ctx.moveTo(s.x-s.vx*.05,s.y-s.vy*.05);
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      s.vx*=Math.exp(-1.45*dt);s.vy=s.vy*Math.exp(-1.45*dt)+dt*65;
      ctx.lineTo(s.x,s.y);ctx.stroke();
      if (s.heart) ctx.fillText("♥",s.x-7,s.y+4);
      else {ctx.beginPath();ctx.arc(s.x,s.y,1.7,0,Math.PI*2);ctx.fill();}
      return true;
    });
    ctx.globalAlpha=1;
    frame=requestAnimationFrame(draw);
  }
  function stop() {
    cancelAnimationFrame(frame);clearTimeout(end);
    sky.hidden=true;
    window.removeEventListener("resize",resize);
    stars=[];rockets=[];
    canvas.width=canvas.height=1;
  }
  button.onclick=()=>{
    stop();
    sky.hidden=false;
    resize();
    window.addEventListener("resize",resize);
    count=0;next=last=performance.now();
    if (motion.reduced) {
      ctx.fillStyle="#ffcfce"; ctx.font="52px Georgia";ctx.textAlign="center";
      ctx.fillText("✧  ♥  ✧",width/2,height*.45);
    } else frame=requestAnimationFrame(draw);
    end=setTimeout(stop,motion.reduced ? 2500 : 12500);
  };
  $("#stopShow").onclick=stop;
  document.addEventListener("keydown",e=>{ if(e.key==="Escape" && !sky.hidden) stop(); });
  document.addEventListener("motionchange",stop);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) stop();});
}
