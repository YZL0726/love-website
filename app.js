"use strict";
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const data = window.LOVE;
const pad = n => String(n).padStart(2, "0");
const dotDate = date => date.replaceAll("-", ".");
const day = 86400000;

function append(parent, tag, content) {
  const node = document.createElement(tag);
  if (content != null) node.textContent = content;
  parent.append(node);
  return node;
}
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", "#" + name);
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  return svg;
}
function warn(message) {
  const note = document.createElement("p");
  note.className = "error";
  note.textContent = message;
  $("main").prepend(note);
}
function setupPage() {
  const { names, labels, siteName } = data;
  document.title = names.join(" & ") + " · " + siteName;
  $("#brand").textContent = siteName;
  for (const key of ["headline", "quote", "ending"]) $("#" + key).textContent = data[key];
  for (const key of ["explore", "together", "open"]) $("#" + key).textContent = labels[key];
  $(".cover").src = data.cover;
  all("h1 span").forEach((el, i) => el.textContent = names[i]);
  $("h1").classList.toggle("long", names.join("").length > 4);
  $("footer small").textContent = names.join("  &  ") + "   ·   SINCE " + dotDate(data.start.slice(0,10));
  const sections = all("main section");
  for (const section of sections) {
    const key = section.id;
    append($("#nav"), "a", labels[key]).href = "#" + key;
    if (key === "home") continue;
    const title = document.createElement("h2");
    title.append(icon("sprig"), labels[key], icon("sprig"));
    const sub = document.createElement("div");
    sub.className = "hand";
    sub.textContent = labels[key + "En"];
    section.prepend(sub, title);
  }
  const links = all("nav a");
  function highlight() {
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = bottom ? sections.length - 1 :
      sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .35);
    links.forEach((a, i) => {
      a.classList.toggle("current", current === i);
      if (i === current) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", highlight, {passive:true});
  window.addEventListener("resize", highlight);
  highlight();
  function menu(open) {
    $("#nav").classList.toggle("visible", open);
    $("#menu").setAttribute("aria-expanded", String(open));
  }
  document.addEventListener("click", e => menu(!!e.target.closest("#menu") && !$("#nav").classList.contains("visible")));
  document.addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });
}

// 用 UTC 的日历运算处理北京时间，避免被访客所在时区和夏令时影响。
function remaining(today, monthDay) {
  const [month, date] = monthDay.split("-").map(Number);
  const year = new Date(today).getUTCFullYear();
  for (let y = year; y <= year + 8; y++) {
    const target = Date.UTC(y, month - 1, date);
    if (target >= today && new Date(target).toISOString().slice(5,10) === monthDay) {
      return { days:(target - today) / day, year:y };
    }
  }
}
function setupTime() {
  const start = Date.parse(data.start.replace(" ", "T") + "+08:00");
  const digits = all(".timer b");
  const cards = data.anniversaries.map(item => {
    const card = append($(".dates"), "article");
    card.append(icon(item.icon));
    append(card, "h3", item.name.replaceAll("{1}", data.names[0]).replaceAll("{2}", data.names[1]));
    const date = item.date === "start" ? data.start.slice(5,10) : item.date;
    return {date, time:append(card,"time"), count:append(card,"p")};
  });
  if (isNaN(start) || new Date(start + 8 * 3600000).toISOString().slice(0,19).replace("T"," ") !== data.start) {
    warn("请检查 config.js 里的开始时间，格式如 2023-05-20 18:30:00。");
  }
  let lastDay;
  function update() {
    const now = Date.now();
    const total = Math.floor(Math.abs(now - start) / 1000) || 0;
    const values = [Math.floor(total / 86400), pad(Math.floor(total / 3600) % 24), pad(Math.floor(total / 60) % 60), pad(total % 60)];
    digits.forEach((digit, i) => {
      if (digit.textContent !== String(values[i])) digit.textContent = values[i];
    });
    const label = now < start ? "距离故事开始还有" : data.labels.together;
    if ($("#together").textContent !== label) $("#together").textContent = label;
    const today = Math.floor((now + 8 * 3600000) / day) * day;
    if (today === lastDay) return;
    lastDay = today;
    for (const {date, time, count} of cards) {
      const next = remaining(today, date);
      if (!next) {
        time.textContent = "请检查日期";
        continue;
      }
      time.textContent = next.year + "." + dotDate(date);
      time.dateTime = next.year + "-" + date;
      count.textContent = next.days ? "还有" : "就是今天 ♡";
      if (next.days) {
        append(count, "b", next.days);
        count.append("天");
      }
    }
  }
  update();
  setInterval(update, 1000);
  document.addEventListener("visibilitychange", update);
}

function setupAlbum() {
  const photos = data.photos;
  const strip = $("#strip");
  const dialog = $("dialog");
  const total = photos.length;
  let current = 0;
  function show(index) {
    current = (index + total) % total;
    const photo = photos[current];
    $("figure img").src = photo.file;
    $("figure img").alt = photo.alt || photo.title;
    $("figcaption").textContent = photo.title + "  ·  " + dotDate(photo.date) + "　" + (current+1) + " / " + total;
    if (!dialog.open) dialog.showModal();
  }
  function thumbnail(parent, index) {
    const photo = photos[index];
    const button = append(parent, "button");
    button.setAttribute("aria-label", "放大查看" + photo.title);
    const img = append(button,"img");
    img.alt = photo.alt || photo.title;
    img.loading = "lazy";
    img.src = photo.file;
    button.onclick = () => show(index);
    return button;
  }
  photos.forEach((photo, i) => {
    const button = thumbnail(strip, i);
    button.className = "photo";
    append(button,"strong",photo.title);
    append(button,"time",dotDate(photo.date)).dateTime = photo.date;
  });
  for (const item of data.stories) {
    const event = append($(".timeline"), "article");
    event.className = "event";
    if (photos[item.photo-1]) thumbnail(event, item.photo-1);
    else append(event,"span","请检查故事里的照片序号");
    event.append(icon("heart"));
    const content = append(event, "div");
    append(content,"time",dotDate(item.date)).dateTime = item.date;
    append(content,"h3",item.title);
    append(content,"p",item.text);
  }
  $(".exit").onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onkeydown = e => {
    if (e.key === "ArrowLeft") show(current-1);
    if (e.key === "ArrowRight") show(current+1);
  };
  let touch;
  dialog.ontouchstart = e => { touch = e.touches[0]; };
  dialog.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - touch.clientX;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY-touch.clientY)) show(current - Math.sign(dx));
  };
  for (const side of ["prev","next"]) {
    const button = $("dialog ." + side);
    button.hidden = total < 2;
    button.onclick = () => show(current + (side === "next" ? 1 : -1));
  }
  if (!total) { $("#album").hidden = true; return; }
  let step, last;
  const position = () => Math.round(strip.scrollLeft / step);
  function go(i) {
    const target = i > last ? 0 : i < 0 ? last : i;
    strip.scrollTo({left:target * step, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }
  $(".gallery .prev").onclick = () => go(position()-1);
  $(".gallery .next").onclick = () => go(position()+1);
  function mark() {
    all(".dots button").forEach((dot, i) => dot.classList.toggle("active", i === position()));
  }
  function layout() {
    step = $(".photo").getBoundingClientRect().width + parseFloat(getComputedStyle(strip).gap);
    last = Math.round((strip.scrollWidth - strip.clientWidth) / step);
    $(".dots").replaceChildren();
    all(".gallery .circle").forEach(button => button.hidden = !last);
    if (last) for (let i = 0; i <= last; i++) {
      const dot = append($(".dots"), "button");
      dot.setAttribute("aria-label","从第 " + (i+1) + " 张开始看");
      dot.onclick = () => go(i);
    }
    mark();
  }
  strip.onscroll = mark;
  new ResizeObserver(layout).observe(strip);
  layout();
}
function setupLetter() {
  const {letter, names, labels} = data;
  const paper = $("#paper");
  append(paper,"div","亲爱的" + names[1] + "：");
  letter.paragraphs.forEach(line => append(paper,"p",line));
  append(paper,"address",letter.signature + names[0] + "\n" + dotDate(letter.date));
  $("#envelope").onclick = () => {
    paper.hidden = !paper.hidden;
    $("#envelope").setAttribute("aria-expanded", String(!paper.hidden));
    $("#open").textContent = paper.hidden ? labels.open : labels.close;
    $("#letter").scrollIntoView();
  };
}
function effects() {
  for (let i=0; i<38; i++) {
    const heart = i < 14;
    const node = append($(".magic"),heart ? "img" : "i");
    node.style.left = Math.random()*99 + "%";
    if (heart) {
      node.src = "images/heart.svg";
      node.style.width = (9+Math.random()*12) + "px";
      node.style.animationDuration = (11+Math.random()*13) + "s";
    } else {
      node.style.top = Math.random()*92 + "%";
      node.style.fontSize = (9+Math.random()*15) + "px";
    }
    node.style.animationDelay = -Math.random()*20 + "s";
  }
}

// 用户点击后，以浏览器自带的声音合成播放轻柔的八音盒旋律。
function setupMusic() {
  const button = $("#music");
  let audio, loop, index = 0;
  const notes = [76,79,83,86,83,79,74,0,72,76,79,83,81,79,76,0,69,72,76,79,83,81,76,72,67,71,74,79,78,74,71,0];
  const bass = [48,52,53,50,45,48,43,47];
  function play(note, volume) {
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    tone.frequency.value = 440 * Math.pow(2,(note - 69)/12);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now+.025);
    gain.gain.exponentialRampToValueAtTime(.0001, now+2.4);
    tone.connect(gain).connect(audio.destination);
    tone.start();
    tone.stop(now+2.5);
  }
  function tick() {
    if (notes[index]) play(notes[index],.055);
    if (index%4 === 0) play(bass[index/4],.075);
    index = (index+1) % notes.length;
  }
  button.onclick = async () => {
    button.disabled = true;
    try {
      audio ??= new AudioContext();
      if (loop) {
        clearInterval(loop);
        loop = null;
        await audio.suspend();
      } else {
        await audio.resume();
        tick();
        loop = setInterval(tick, 430);
      }
      button.setAttribute("aria-pressed", String(!!loop));
      button.setAttribute("aria-label", loop ? "暂停音乐" : "播放音乐");
    } catch {
      warn("当前浏览器无法播放音乐，请尝试使用新版 Edge 或 Chrome。");
    } finally { button.disabled = false; }
  };
}
try {
  setupPage();
  setupTime();
  setupAlbum();
  setupLetter();
  setupMusic();
  effects();
} catch (error) {
  warn("页面读取失败，请检查 config.js 里的引号、逗号和括号是否完整。");
  console.error(error);
}
