
(function(){
"use strict";
var RM   = matchMedia("(prefers-reduced-motion: reduce)").matches;
var FINE = matchMedia("(pointer:fine)").matches;
var $  = function(s,r){ return (r||document).querySelector(s); };
var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var clamp = function(v,a,b){ return v<a?a:(v>b?b:v); };

(function(){
var leiste = document.querySelector(".snav .navbar");
if (!leiste) return;
var messen = function(){
document.documentElement.style.setProperty("--navh",
Math.round(leiste.getBoundingClientRect().height) + "px");
};
messen();
if (window.ResizeObserver) new ResizeObserver(messen).observe(leiste);
else addEventListener("resize", messen);
addEventListener("load", messen);
})();

(function(){
var knopf = document.getElementById("navToggle"),
feld  = document.getElementById("navlinks");
if (!knopf || !feld) return;
document.documentElement.classList.add("js-nav");
function setzen(offen){
feld.classList.toggle("offen", offen);
knopf.setAttribute("aria-expanded", offen ? "true" : "false");
var t = knopf.querySelector(".sr");
if (t) t.textContent = offen ? "Menü schließen" : "Menü öffnen";
}
knopf.addEventListener("click", function(){
setzen(knopf.getAttribute("aria-expanded") !== "true");
});
feld.addEventListener("click", function(e){
if (e.target.closest("a")) setzen(false);
});
document.addEventListener("keydown", function(e){
if (e.key === "Escape" && knopf.getAttribute("aria-expanded") === "true"){
setzen(false); knopf.focus();
}
});
document.addEventListener("click", function(e){
if (knopf.getAttribute("aria-expanded") !== "true") return;
if (!e.target.closest(".navbar")) setzen(false);
});
addEventListener("resize", function(){
if (innerWidth >= 768 && knopf.getAttribute("aria-expanded") === "true") setzen(false);
});
})();
var tickFns = [];
(function tick(){ for (var i=0;i<tickFns.length;i++) tickFns[i](); requestAnimationFrame(tick); })();

var PAL = {rgb:"217,179,108", rgb2:"242,220,169", bg:"10,14,20"};

(function(){
try {
var cs = getComputedStyle(document.body);
var r = cs.getPropertyValue("--inf-rgb").trim(), r2 = cs.getPropertyValue("--inf-rgb-2").trim();
if (r) PAL.rgb = r; if (r2) PAL.rgb2 = r2;
} catch(e){}
})();
function hexToRgb(x){
x = String(x).trim().replace("#","");
if (x.length === 3) x = x[0]+x[0]+x[1]+x[1]+x[2]+x[2];
var v = parseInt(x,16);
return ((v>>16)&255)+","+((v>>8)&255)+","+(v&255);
}
(function(){

var cs = getComputedStyle(document.body);
var a = cs.getPropertyValue("--inf-rgb").trim(), b = cs.getPropertyValue("--inf-rgb-2").trim();
if (a) PAL.rgb = a;
if (b) PAL.rgb2 = b;
try { PAL.bg = hexToRgb(cs.getPropertyValue("--inf-bg")); } catch(e){}
})();

(function(){
var nav = $(".snav"); if (!nav) return;
var last = 0;
window.addEventListener("scroll", function(){
var y = window.scrollY;
nav.classList.toggle("compact", y > 120);
last = y;
}, {passive:true});
$$(".navlinks").forEach(function(ul){
var hi = $(".navhi", ul); if (!hi) return;
function move(a){
hi.style.width = a.offsetWidth + "px";
hi.style.transform = "translateX(" + a.offsetLeft + "px)";
hi.style.opacity = "1";
}
$$("a", ul).forEach(function(a){
a.addEventListener("pointerenter", function(){ move(a); });
a.addEventListener("focus", function(){ move(a); });
});
ul.addEventListener("pointerleave", function(){ hi.style.opacity = "0"; });
ul.addEventListener("focusout", function(){ hi.style.opacity = "0"; });
var cur = $('a[aria-current="page"]', ul);
if (cur) cur.classList.add("is-current");
});
})();

var io = null;
if ("IntersectionObserver" in window && !RM){
io = new IntersectionObserver(function(en){
en.forEach(function(e){
if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
});
}, {rootMargin:"0px 0px -10% 0px", threshold:0.06});
}
$$(".fade, h1, h2, .quote").forEach(function(el){
if (!io){ el.classList.add("in"); return; }
io.observe(el);
});
setTimeout(function(){
$$(".hero .fade, .hero h1, .pagehero .fade, .pagehero h1").forEach(function(el){
el.classList.add("in");
});
}, 60);

$$(".acc, .faq").forEach(function(group){
var items = $$("details", group);
items.forEach(function(d){
d.addEventListener("toggle", function(){
if (!d.open) return;
items.forEach(function(o){ if (o !== d) o.open = false; });
});
});
});

(function(){
var t = $("#mq1"); if (!t) return;
var M = ["Osteopathie","Chiropraktik","Stoßwellentherapie","Hochenergie-Induktion",
"Dry Needling","Akupunktur","Myofasziale Techniken","Triggerpunkt-Therapie",
"Elektrotherapie","Schröpfen","Kiefer & CMD","Infusionstherapie"];
var html = M.map(function(m){ return "<span>"+m+"</span>"; }).join("");
t.innerHTML = html + html;
var btn = $("#mqPause"); if (!btn) return;
if (RM){ t.classList.add("paused"); btn.setAttribute("aria-pressed","true");
$(".mq-txt", btn).textContent = "Laufband starten"; }
btn.addEventListener("click", function(){
var p = t.classList.toggle("paused");
btn.setAttribute("aria-pressed", String(p));
$(".mq-txt", btn).textContent = p ? "Laufband starten" : "Laufband anhalten";
});
})();

if (FINE && !RM){
var mag = $$("[data-magnetic]").map(function(el){
return {el:el, tx:0, ty:0, cx:0, cy:0, rect:null};
});
if (mag.length){
var stale = true;
function invalidate(){ stale = true; }
window.addEventListener("scroll", invalidate, {passive:true});
window.addEventListener("resize", invalidate);
document.addEventListener("pointermove", function(e){
if (stale){
for (var i=0;i<mag.length;i++) mag[i].rect = mag[i].el.getBoundingClientRect();
stale = false;
}
for (var j=0;j<mag.length;j++){
var m = mag[j], r = m.rect;
if (!r || !r.width || m.el.offsetParent === null){ m.tx=0; m.ty=0; continue; }
var dx = e.clientX - (r.left + r.width/2), dy = e.clientY - (r.top + r.height/2);
if (Math.sqrt(dx*dx + dy*dy) < r.width*0.95 + 60){ m.tx = dx*0.2; m.ty = dy*0.2; }
else { m.tx = 0; m.ty = 0; }
}
}, {passive:true});
tickFns.push(function(){
for (var i=0;i<mag.length;i++){
var m = mag[i];
m.cx += (m.tx-m.cx)*0.11; m.cy += (m.ty-m.cy)*0.11;
if (Math.abs(m.cx) < 0.05 && Math.abs(m.cy) < 0.05 && m.tx === 0 && m.ty === 0){
if (m.el.style.transform) m.el.style.transform = "";
} else {
m.el.style.transform = "translate("+m.cx.toFixed(2)+"px,"+m.cy.toFixed(2)+"px)";
}
}
});
}
}

if (FINE && !RM){
var cur = $("#cursor");
if (cur){
var cx=0, cy=0, mx=0, my=0;
document.addEventListener("pointermove", function(e){
mx=e.clientX; my=e.clientY; cur.classList.add("on");
});
document.addEventListener("pointerleave", function(){ cur.classList.remove("on"); });
tickFns.push(function(){
cx += (mx-cx)*0.18; cy += (my-cy)*0.18;
cur.style.transform = "translate("+cx.toFixed(1)+"px,"+cy.toFixed(1)+"px)";
});
document.addEventListener("pointerover", function(e){
var hit = e.target.closest ? e.target.closest("button,a,summary,[data-cursor],.topic,.mix") : null;
cur.classList.toggle("big", !!hit);
});
}
}

(function(){
var cv = $("#palp"); if (!cv) return;
var cvF = $("#palpFront");                       
var ctx = cv.getContext("2d");
var ctxF = cvF ? cvF.getContext("2d") : null;
var w=0,h=0,dpr=1,t=0;
var px=-9999, py=-9999, tx=-9999, ty=-9999, auto=!FINE;
function size(){
var r = cv.getBoundingClientRect();
dpr = Math.min(devicePixelRatio||1, 2);
w = Math.max(1,Math.round(r.width)); h = Math.max(1,Math.round(r.height));
cv.width = w*dpr; cv.height = h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
if (cvF){ cvF.width = w*dpr; cvF.height = h*dpr; ctxF.setTransform(dpr,0,0,dpr,0,0); }
}
size(); window.addEventListener("resize", size);
cv.parentElement.addEventListener("pointermove", function(e){
var r = cv.getBoundingClientRect(); tx = e.clientX-r.left; ty = e.clientY-r.top; auto=false;
});
cv.parentElement.addEventListener("pointerleave", function(){ auto = true; });
var LINES = 26, STEP = 16, R = 215, AMP = 84;

var SOFT = cv.closest(".pagehero") ? 0.35 : 1;
var figur = cv.parentElement.querySelector(".hero-figur");
tickFns.push(function(){
var r = cv.getBoundingClientRect();
if (r.bottom < 0 || r.top > window.innerHeight) return;
t += RM ? 0 : 0.006;
if (auto){ tx = w*(0.5 + 0.32*Math.cos(t*0.85)); ty = h*(0.52 + 0.26*Math.sin(t*1.25)); }
px += (tx-px)*0.07; py += (ty-py)*0.07;
ctx.clearRect(0,0,w,h);
if (ctxF) ctxF.clearRect(0,0,w,h);

var fx=0, fy=0, frx=0, fry=0, hatFigur=false;
if (figur && figur.offsetParent){
var fr = figur.getBoundingClientRect();
fx = fr.left - r.left + fr.width*0.50;
fy = fr.top  - r.top  + fr.height*0.42;
frx = fr.width*0.46; fry = fr.height*0.50;
hatFigur = frx > 20 && fry > 20;
}
var glow = ctx.createRadialGradient(px,py,0,px,py,R*1.5);
glow.addColorStop(0,"rgba(71,164,198,"+(0.13*SOFT).toFixed(3)+")");
glow.addColorStop(0.55,"rgba(71,164,198,"+(0.05*SOFT).toFixed(3)+")");
glow.addColorStop(1,"rgba(71,164,198,0)");
ctx.fillStyle = glow; ctx.fillRect(0,0,w,h);
var gap = h/(LINES-1);
for (var i=0;i<LINES;i++){
var y0 = i*gap;
var pfad = new Path2D();
for (var x=0;x<=w+STEP;x+=STEP){
var dx = x-px, dy = y0-py, d2 = dx*dx + dy*dy;
var f = Math.exp(-d2/(2*R*R));
var y = y0 + (dy>=0?1:-1)*f*AMP + Math.sin(x*0.0055 + t*1.5 + i*0.42)*7;
if (hatFigur){

var ex = (x-fx)/frx, ey = (y0-fy)/fry;
var g = Math.exp(-(ex*ex + ey*ey)*1.15);
y += (ey>=0?1:-1) * g * 82;
}
if (x===0) pfad.moveTo(x,y); else pfad.lineTo(x,y);
}
var fade = (0.13 + 0.34*Math.sin((i/(LINES-1))*Math.PI)) * SOFT;
ctx.lineWidth = 1;
ctx.strokeStyle = "rgba(15,86,115," + fade.toFixed(3) + ")";
ctx.stroke(pfad);

if (hatFigur && ctxF){

var scan = fy + Math.sin(t*0.5) * fry * 1.02;
var nah = Math.exp(-Math.pow((y0 - scan)/(fry*0.20), 2));
for (var k=0;k<2;k++){
var sk = k ? 0.74 : 1.12;
var el = new Path2D();
el.ellipse(fx, fy, frx*sk, fry*sk, 0, 0, Math.PI*2);
ctxF.save(); ctxF.clip(el);
var a = fade*(k?2.6:1.7) + nah*(k?0.34:0.24);
ctxF.strokeStyle = "rgba(71,164,198," + Math.min(a,0.95).toFixed(3) + ")";
ctxF.lineWidth = (k ? 1.45 : 1.2) + nah*1.1;
ctxF.stroke(pfad);
ctxF.restore();
}

var zw = new Path2D();
for (var x2=0;x2<=w+STEP;x2+=STEP){
var y1 = y0 + gap*0.5;
var dx2 = x2-px, dy2 = y1-py;
var f2 = Math.exp(-(dx2*dx2 + dy2*dy2)/(2*R*R));
var yy = y1 + (dy2>=0?1:-1)*f2*AMP + Math.sin(x2*0.0055 + t*1.5 + i*0.42)*7;
var ex2 = (x2-fx)/frx, ey2 = (y1-fy)/fry;
var g2 = Math.exp(-(ex2*ex2 + ey2*ey2)*1.15);
yy += (ey2>=0?1:-1) * g2 * 82;
if (x2===0) zw.moveTo(x2,yy); else zw.lineTo(x2,yy);
}
var elz = new Path2D();
elz.ellipse(fx, fy, frx*0.86, fry*0.88, 0, 0, Math.PI*2);
ctxF.save(); ctxF.clip(elz);
ctxF.strokeStyle = "rgba(71,164,198," + (fade*1.15).toFixed(3) + ")";
ctxF.lineWidth = 0.8; ctxF.stroke(zw); ctxF.restore();
}
}

if (hatFigur && ctxF){
var sy = fy + Math.sin(t*0.5) * fry * 1.02;
var elS = new Path2D();
elS.ellipse(fx, fy, frx*1.12, fry*1.12, 0, 0, Math.PI*2);
ctxF.save(); ctxF.clip(elS);
var lg = ctxF.createLinearGradient(fx-frx, 0, fx+frx, 0);
lg.addColorStop(0,"rgba(71,164,198,0)");
lg.addColorStop(0.5,"rgba(71,164,198,.55)");
lg.addColorStop(1,"rgba(71,164,198,0)");
ctxF.strokeStyle = lg; ctxF.lineWidth = 1.4;
ctxF.beginPath(); ctxF.moveTo(fx-frx*1.2, sy); ctxF.lineTo(fx+frx*1.2, sy); ctxF.stroke();
ctxF.restore();
}
});
})();

(function(){
var cv = $("#fluid"); if (!cv) return;
var ctx = cv.getContext("2d"), w=0,h=0,dpr=1,t=0;
function size(){
var r = cv.getBoundingClientRect();
dpr = Math.min(devicePixelRatio||1, 2);
w = Math.max(1,Math.round(r.width)); h = Math.max(1,Math.round(r.height));
cv.width = w*dpr; cv.height = h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
}
size(); window.addEventListener("resize", size);
var LAYERS = 5;
tickFns.push(function(){
var rc = cv.getBoundingClientRect();
if (rc.bottom < 0 || rc.top > window.innerHeight) return;
if (!RM) t += 0.0045;
ctx.clearRect(0,0,w,h);
for (var i=0;i<LAYERS;i++){
var k = i/(LAYERS-1);
var base = h*(0.30 + i*0.145) + Math.sin(t*0.6 + i)*10;
var amp = 26 + i*11, ph = t*(0.8 + i*0.15) + i*1.35, depth = 150 + i*26;
function surf(x){
return base + Math.sin(x*0.0016 + ph)*amp + Math.sin(x*0.0044 - ph*1.2)*amp*0.38;
}
ctx.beginPath();
ctx.moveTo(0, surf(0));
for (var x=0;x<=w;x+=10) ctx.lineTo(x, surf(x));
ctx.lineTo(w, surf(w)+depth); ctx.lineTo(0, surf(0)+depth); ctx.closePath();
var g = ctx.createLinearGradient(0, base-amp, 0, base+depth);
g.addColorStop(0, "rgba("+PAL.rgb+","+(0.055 - k*0.022).toFixed(3)+")");
g.addColorStop(0.35,"rgba("+PAL.rgb+","+(0.022 - k*0.009).toFixed(3)+")");
g.addColorStop(1, "rgba("+PAL.rgb+",0)");
ctx.fillStyle = g; ctx.fill();
ctx.beginPath();
for (var x2=0;x2<=w;x2+=10){
var y2 = surf(x2);
if (x2===0) ctx.moveTo(x2,y2); else ctx.lineTo(x2,y2);
}
ctx.strokeStyle = "rgba("+PAL.rgb2+","+(0.040 - k*0.018).toFixed(3)+")";
ctx.lineWidth = 7; ctx.stroke();
ctx.strokeStyle = "rgba("+PAL.rgb2+","+(0.16 - k*0.07).toFixed(3)+")";
ctx.lineWidth = 1.3; ctx.stroke();
}
var gl = ctx.createRadialGradient(w*0.74,h*0.34,0,w*0.74,h*0.34,Math.max(w,h)*0.6);
gl.addColorStop(0,"rgba("+PAL.rgb+",.07)");
gl.addColorStop(1,"rgba("+PAL.rgb+",0)");
ctx.fillStyle = gl; ctx.fillRect(0,0,w,h);
});
})();

function sectionProgress(el){
var r = el.getBoundingClientRect();
var total = r.height - window.innerHeight;
if (total <= 0) return 0;
return clamp(-r.top / total, 0, 1);
}

var rails = [
{sec:$("#leistungen"), track:$("#railTrack"), bar:$("#railBar")},
{sec:$("#mixes"),      track:$("#mixTrack"),  bar:$("#mixBar")}
].filter(function(r){ return r.sec && r.track; });
function autoHeights(){

var swipe = RM || !FINE || window.innerWidth < 900;
rails.forEach(function(r){
r.sec.classList.toggle("is-swipe", swipe);
if (swipe){ r.sec.style.height = ""; r.track.style.transform = ""; r.over = 0; return; }

r.track.style.transform = "none";
var kinder = r.track.children, letzte = kinder[kinder.length - 1];
var padR = parseFloat(getComputedStyle(r.track).paddingRight) || 0;
var breite = letzte ? letzte.getBoundingClientRect().right - r.track.getBoundingClientRect().left
: r.track.scrollWidth;
var over = Math.max(0, breite + padR - window.innerWidth);
r.sec.style.height = (window.innerHeight + over) + "px";
r.over = over;
});
}
if (rails.length){
autoHeights();
window.addEventListener("resize", autoHeights);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(autoHeights);
tickFns.push(function(){
rails.forEach(function(r){
if (r.sec.classList.contains("is-swipe")) return;
var p = sectionProgress(r.sec);
r.track.style.transform = "translate3d(" + (-(r.over||0) * p) + "px,0,0)";
if (r.bar) r.bar.style.setProperty("--rp", (p*100).toFixed(1) + "%");
});
});
}

(function(){
var outer = $(".steps-outer"), steps = $$("#stepsGrid .stp");
if (!outer || !steps.length) return;
if (RM){ steps.forEach(function(s){ s.classList.add("on"); }); return; }
tickFns.push(function(){
var r = outer.getBoundingClientRect();
if (r.bottom < 0 || r.top > window.innerHeight) return;
var p = sectionProgress(outer);
steps.forEach(function(el,i){ el.classList.toggle("on", p >= (i*0.26) + 0.04); });
});
})();

(function(){
var cv = $("#floodC"), outer = $(".flood-outer"), sec = $(".flood");
if (!cv || !outer || !sec) return;
var floodLines = $$(".flood .eyebrow, .flood h2 .ln, .flood p");
var ctx = cv.getContext("2d"), w=0,h=0,dpr=1,t=0;
function size(){
var r = cv.getBoundingClientRect();
dpr = Math.min(devicePixelRatio||1,2);
w = Math.max(1,Math.round(r.width)); h = Math.max(1,Math.round(r.height));
cv.width = w*dpr; cv.height = h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
}
size(); window.addEventListener("resize", size);
tickFns.push(function(){
var r = outer.getBoundingClientRect();
if (r.bottom < 0 || r.top > window.innerHeight) return;
var p = sectionProgress(outer);
var e = clamp((p-0.06)/0.62, 0, 1);
t += 0.02;
var level = h * (1 - e);
ctx.clearRect(0,0,w,h);

var amp = 16*(1-e*0.5), amp2 = 7*(1-e*0.5);
function surfaceY(x){
return level + Math.sin(x*0.010 + t*1.5)*amp + Math.sin(x*0.027 - t*2.2)*amp2;
}
var wave = new Path2D();
wave.moveTo(0,h); wave.lineTo(0,surfaceY(0));
for (var x=0;x<=w;x+=6) wave.lineTo(x, surfaceY(x));
wave.lineTo(w,h); wave.closePath();
ctx.save();
ctx.shadowColor = "rgba("+PAL.rgb+",.55)";
ctx.shadowBlur = 40; ctx.shadowOffsetY = -6;
ctx.fillStyle = "rgb("+PAL.bg+")";
ctx.fill(wave);
ctx.restore();
ctx.save(); ctx.clip(wave);
var g = ctx.createLinearGradient(0,level-amp,0,level+38);
g.addColorStop(0,"rgba("+PAL.rgb2+",.32)");
g.addColorStop(0.30,"rgba("+PAL.rgb+",.14)");
g.addColorStop(1,"rgba("+PAL.rgb+",0)");
ctx.fillStyle = g; ctx.fillRect(0, level-amp-4, w, amp+46);
ctx.globalAlpha = 0.045;
for (var s=0;s<5;s++){
var sx = w*(s+0.5)/5 + Math.sin(t*0.45 + s*1.7)*46;
var gg = ctx.createLinearGradient(sx-44,0,sx+44,0);
gg.addColorStop(0,"rgba("+PAL.rgb2+",0)");
gg.addColorStop(0.5,"rgba("+PAL.rgb2+",1)");
gg.addColorStop(1,"rgba("+PAL.rgb2+",0)");
ctx.fillStyle = gg; ctx.fillRect(sx-44, level, 88, h-level);
}
ctx.globalAlpha = 1; ctx.restore();
ctx.beginPath();
for (var x2=0;x2<=w;x2+=6){
var y2 = surfaceY(x2);
if (x2===0) ctx.moveTo(x2,y2); else ctx.lineTo(x2,y2);
}
ctx.strokeStyle = "rgba("+PAL.rgb2+","+(0.6*(1-e*0.25)).toFixed(3)+")";
ctx.lineWidth = 1.6; ctx.stroke();

var secTop = sec.getBoundingClientRect().top;
for (var li=0; li<floodLines.length; li++){
var el = floodLines[li], lr = el.getBoundingClientRect();
var wet = level < (lr.top - secTop + lr.height * 0.55);
if (el._wet !== wet){ el.classList.toggle("wet", wet); el._wet = wet; }
}
});
})();

(function(){
var out = $("#refundOut"); if (!out) return;
function zeige(key){
$$("[data-ins-text]", out).forEach(function(el){
el.hidden = el.getAttribute("data-ins-text") !== key;
});
}
$$(".segbtns button").forEach(function(b){
b.addEventListener("click", function(){
$$(".segbtns button").forEach(function(o){
o.setAttribute("aria-pressed", String(o === b));
});
zeige(b.dataset.ins);
});
});
})();

(function(){
var dlg = $("#urkDialog"); if (!dlg || !dlg.showModal) return;
var bild = $("#urkBild"), titel = $("#urkTitel");
$$("[data-urk]").forEach(function(b){
b.addEventListener("click", function(){
var name = b.getAttribute("data-urk");
var klein = $('.urk-blatt[data-urk="' + name + '"]');
var img = klein && $("img", klein);
titel.textContent = b.getAttribute("data-titel");
bild.alt = img ? img.alt : "Urkunde";
if (klein){ bild.width = klein.dataset.w; bild.height = klein.dataset.h; }
bild.src = (img ? img.getAttribute("src") : "").replace("-k.webp", ".webp");
dlg.showModal();
});
});
dlg.addEventListener("click", function(e){ if (e.target === dlg) dlg.close(); });
})();

(function(){
var reihe = $("#urkReihe"), band = $("#urkBand"); if (!reihe || !band) return;
var nav = $(".urk-nav"), lauf = $("#urkLauf"), pfeile = $$(".urk-pfeil");
var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (nav) nav.hidden = false;
function stand(){
var max = reihe.scrollWidth - reihe.clientWidth, x = reihe.scrollLeft;
band.classList.toggle("links", x > 24);
band.classList.toggle("am-ende", x > max - 4);
pfeile.forEach(function(p){
p.disabled = p.dataset.urkDir === "-1" ? x <= 24 : x > max - 4;
});
if (lauf){
var anteil = reihe.clientWidth / reihe.scrollWidth;
lauf.style.width = (anteil * 100) + "%";
lauf.style.left = ((max > 0 ? x / max : 0) * (1 - anteil) * 100) + "%";
}
}
pfeile.forEach(function(p){
p.addEventListener("click", function(){
reihe.scrollBy({left: Number(p.dataset.urkDir) * reihe.clientWidth * 0.75,
behavior: ruhig ? "auto" : "smooth"});
});
});
reihe.addEventListener("scroll", stand, {passive: true});
window.addEventListener("resize", stand);
stand();
})();

var DOW=["So","Mo","Di","Mi","Do","Fr","Sa"],
MON=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"],
DOWL=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],
MONL=["Januar","Februar","März","April","Mai","Juni","Juli","August","September",
"Oktober","November","Dezember"],
TIMES=["08:50","10:20","11:40","13:10","14:30","16:00","17:20","18:20"];
function workdays(n){
var out=[], d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+1);
while(out.length<n){ if(d.getDay()!==0 && d.getDay()!==6) out.push(new Date(d)); d.setDate(d.getDate()+1); }
return out;
}
function slotsFor(d,i){
var seed=(d.getDate()*7 + i*13) % 11;
return TIMES.filter(function(x,j){ return (seed+j*5)%7 !== 0; })
.map(function(x,j){ return {time:x, free:((seed+j*3)%5)!==0}; });
}

var TQ = window.OSTEO_TERMIN || {token:"", beispiel:false};
var DAYS = workdays(10), firstFree=null;
for (var fi=0; fi<DAYS.length && !firstFree; fi++){
var fs = slotsFor(DAYS[fi],fi).filter(function(s){return s.free;});
if (fs.length) firstFree = {d:DAYS[fi], t:fs[0].time};
}
function slotSchreiben(d, t){
var lang = DOWL[d.getDay()]+", "+d.getDate()+". "+MONL[d.getMonth()]+" · "+t+" Uhr";
["#nextSlot","#nextSlotInf"].forEach(function(s){ if ($(s)) $(s).textContent = lang; });
var kurz = DOW[d.getDay()]+", "+String(d.getDate()).padStart(2,"0")+"."+
String(d.getMonth()+1).padStart(2,"0")+". · "+t;
if ($("#nextSlotShort")) $("#nextSlotShort").textContent = kurz;
}
function terminAnzeigeAus(){
$$("[data-termin]").forEach(function(el){ el.hidden = true; });
}
function beispielKennzeichnen(){
$$("[data-termin]").forEach(function(el){
if (el.querySelector(".termin-beispiel")) return;
var m = document.createElement("span");
m.className = "termin-beispiel";
m.textContent = "Beispielzeit";
el.appendChild(m);
});
}

function teaserHolen(token){
return fetch("https://my.lemniscus.de/mvc/pss/teaser?token=" + encodeURIComponent(token),
{mode:"cors", credentials:"omit"})
.then(function(r){ if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
.then(function(j){
var liste = j && (j.teasers || j.slots || j.termine || j.appointments || (Array.isArray(j) ? j : null));
if (!liste || !liste.length) throw new Error("keine Zeiten");
var erst = liste[0];
var d = new Date(erst.start || erst.datum || erst.date || erst);
if (isNaN(d)) throw new Error("Datum unlesbar");
var t = String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
slotSchreiben(d, t);
});
}
if (TQ.token){
teaserHolen(TQ.token).catch(function(){
terminAnzeigeAus();
});
} else if (TQ.beispiel){
if (firstFree) slotSchreiben(firstFree.d, firstFree.t);
beispielKennzeichnen();
} else {
terminAnzeigeAus();
}
var SERVICES = {
beschwerden:[
{n:"Osteopathie · Erstbehandlung", d:"60 Min", p:"155 €"},
{n:"Osteopathie · Folgebehandlung", d:"50 Min", p:"145 €"},
{n:"Chiropraktik", d:"50 Min", p:"145 €"},
{n:"Kieferbehandlung bei CMD", d:"50 Min", p:"145 €"},
{n:"Kurzbehandlung", d:"30 Min", p:"100 €"}],
performance:[
{n:"Performance-Screening & Behandlung", d:"60 Min", p:"155 €"},
{n:"Stoßwellentherapie", d:"30 Min", p:"100 €"},
{n:"Hochenergie-Induktionstherapie", d:"20 Min", p:"100 €"},
{n:"Dry Needling / Triggerpunkt", d:"30 Min", p:"100 €"},
{n:"Myofasziale Lösetechniken", d:"50 Min", p:"145 €"}],
infusion:[
{n:"Erstberatung & Infusion", d:"55 Min", p:"n. n."},
{n:"Recovery — nach der Belastung", d:"45 Min", p:"n. n."},
{n:"Immun — Vitamin C und Zink", d:"45 Min", p:"n. n."},
{n:"Energie — B-Vitamin-Komplex", d:"45 Min", p:"n. n."},
{n:"Behandlung plus Infusion", d:"90 Min", p:"n. n."}]
};
var LBL = {beschwerden:"Beschwerden", performance:"Performance", infusion:"Infusion"};

var lem = $("#lemKalender");
if (lem){
var lemLaden = function(){
if (window.pssConfig) return;
window.pssConfig = {host:"https://my.lemniscus.de", token:lem.dataset.token,
showMainVideoTeaser:false, showTermineTeaser:true, showFooter:false};
$("#lemTor").hidden = true; $("#lemLaed").hidden = false;
var s = document.createElement("script");
s.src = window.pssConfig.host + "/lem/app.nocache-pss.js?v=" + Date.now();
document.head.appendChild(s);
var warte = setInterval(function(){
if ($("#pss-content")){ clearInterval(warte); $("#lemLaed").hidden = true; }
}, 300);
var lang = function(el){ return (el.textContent || "").length > 1500; };
var langKlappen = function(){
$$("#pss div, #pss section").forEach(function(el){
if (el.dataset.lemLang || el.closest("[data-lem-lang]") || !lang(el)) return;
if (el.querySelector("input,select,textarea,button")) return;
var n = el.textContent.length;
if ([].some.call(el.children, function(k){ return (k.textContent||"").length > n*.8; })) return;
el.dataset.lemLang = "zu";
var b = document.createElement("button");
b.type = "button"; b.className = "lem-lang-knopf";
b.setAttribute("aria-expanded", "false");
b.textContent = "Ganzen Text anzeigen";
b.addEventListener("click", function(){
var zu = el.dataset.lemLang === "zu";
el.dataset.lemLang = zu ? "auf" : "zu";
b.setAttribute("aria-expanded", String(zu));
b.textContent = zu ? "Text wieder einklappen" : "Ganzen Text anzeigen";
});
el.parentNode.insertBefore(b, el.nextSibling);
});
};
new MutationObserver(function(){
$$("#pss select:not([aria-label])").forEach(function(el){
if (!el.labels || !el.labels.length) el.setAttribute("aria-label", "Sprache");
});
langKlappen();
}).observe(lem, {childList:true, subtree:true});
};
$("#lemLaden").addEventListener("click", lemLaden);
if (location.hash === "#kalender") lemLaden();
}

var bk = $("#booking");
if (bk){
var lastFocus=null;
function openBooking(){
lastFocus = document.activeElement;
bk.classList.add("is-open"); document.body.style.overflow="hidden";
var f = bk.querySelector("a.wahl, .wahl-mail a"); if (f) f.focus();
}
function closeBooking(){
bk.classList.remove("is-open"); document.body.style.overflow="";
if (lastFocus) lastFocus.focus();
}
$$(".js-book").forEach(function(b){
b.addEventListener("click", function(e){ e.preventDefault(); openBooking(); });
});
$("#bkClose").addEventListener("click", closeBooking);
bk.addEventListener("click", function(e){ if(e.target===bk) closeBooking(); });
$$("a", bk).forEach(function(a){
a.addEventListener("click", function(){
bk.classList.remove("is-open"); document.body.style.overflow="";
});
});
document.addEventListener("keydown", function(e){
if (!bk.classList.contains("is-open")) return;
if (e.key === "Escape"){ closeBooking(); return; }
if (e.key !== "Tab") return;
var f = $$('a[href],button:not(:disabled)', bk)
.filter(function(el){ return el.offsetParent !== null; });
if (!f.length) return;
var first=f[0], last=f[f.length-1];
if (e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
else if (!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
});
}
})();

(function(){
var reels = Array.prototype.slice.call(document.querySelectorAll(".js-reel"));
if (!reels.length) return;
var schalter = Array.prototype.slice.call(document.querySelectorAll(".js-reeltoggle"));
var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var angehalten = ruhig;
function quelle(v){
if (!v.getAttribute("src") && v.dataset.src){ v.src = v.dataset.src; }
}
function spiel(v){
if (angehalten) return;
quelle(v);
var p = v.play();
if (p && p.catch) p.catch(function(){});
}
var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(eintraege){
eintraege.forEach(function(e){
if (e.isIntersecting) spiel(e.target); else e.target.pause();
});
}, {threshold:.35}) : null;
if (io) reels.forEach(function(v){ io.observe(v); });
else reels.forEach(spiel);
function beschriften(){
schalter.forEach(function(b){
var eins = b.hasAttribute("data-einzeln");
b.setAttribute("aria-pressed", angehalten ? "true" : "false");
b.textContent = (angehalten ? (eins ? "Video abspielen" : "Videos abspielen")
: (eins ? "Video anhalten"  : "Videos anhalten"));
});
}
schalter.forEach(function(b){
b.addEventListener("click", function(){
angehalten = !angehalten;
reels.forEach(function(v){ if (angehalten) v.pause(); else spiel(v); });
beschriften();
});
});
beschriften();
})();

(function(){
var $  = function(s,r){ return (r||document).querySelector(s); };
var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var RM_TOP = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
var leiste = document.querySelector(".entwahl");
if (leiste) Array.prototype.forEach.call(leiste.querySelectorAll("[data-ent]"), function(el){
el.addEventListener("click", function(){
try { localStorage.setItem("osteomedis-entwurf", el.dataset.ent); } catch(e){}
});
});

(function () {
Array.prototype.forEach.call(document.querySelectorAll(".film-start"), function (start) {
start.addEventListener("click", function () {
var rahmen = document.createElement("iframe");
rahmen.src = "https://player.vimeo.com/video/" + this.dataset.vimeo + "?autoplay=1&dnt=1" +
(this.dataset.h ? "&h=" + this.dataset.h : "");
rahmen.title = this.dataset.titel || "Imagefilm Osteomedis";
rahmen.allow = "autoplay; fullscreen; picture-in-picture";
rahmen.setAttribute("allowfullscreen", "");
this.parentNode.replaceChild(rahmen, this);
rahmen.focus();
});
});
})();

(function () {
var feld = document.getElementById("finderFeld");
var liste = document.getElementById("finderTreffer");
var daten = document.getElementById("finderDaten");
if (!feld || !liste || !daten) return;
var D;
try { D = JSON.parse(daten.textContent); } catch (e) { return; }
var wurzel = feld.form.getAttribute("action").replace(/beschwerden\/$/, "");

function norm(s) {
return s.toLowerCase()
.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
.replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
var index = {};
Object.keys(D.i).forEach(function (slug) {
index[slug] = D.i[slug].map(norm);
});
function suche(eingabe) {
var teile = norm(eingabe).split(" ").filter(function (w) { return w.length >= 3; });
if (!teile.length) return [];
var punkte = {};
Object.keys(index).forEach(function (slug) {
var p = 0;
teile.forEach(function (w) {
index[slug].forEach(function (k) {
if (k === w) p += 10;              // volltreffer
else if (k.indexOf(w) === 0) p += 6;  // wortanfang
else if (k.indexOf(w) > -1) p += 3;   // enthalten
else if (w.length >= 5 && w.indexOf(k) === 0) p += 4; // eingabe länger
});
});
if (p) punkte[slug] = p;
});
return Object.keys(punkte)
.sort(function (a, b) { return punkte[b] - punkte[a]; })
.slice(0, 4);
}
var aktiv = -1;
function zeichne(treffer) {
aktiv = -1;
if (!treffer.length) {
liste.hidden = true; liste.innerHTML = "";
feld.setAttribute("aria-expanded", "false");
return;
}
liste.innerHTML = treffer.map(function (slug, i) {
var n = D.n[slug];
return '<li role="option" id="ft' + i + '" aria-selected="false">'
+ '<a href="' + wurzel + slug + '/">'
+ '<b>' + n[0] + "</b>"
+ '<span class="ft-fach">' + n[1] + "</span>"
+ '<span class="ft-teaser">' + n[2] + "</span>"
+ '<span class="ft-go" aria-hidden="true">→</span></a></li>';
}).join("");
liste.hidden = false;
feld.setAttribute("aria-expanded", "true");
}
function markiere(i) {
var opts = liste.querySelectorAll("li");
if (!opts.length) return;
aktiv = (i + opts.length) % opts.length;
opts.forEach(function (o, k) {
o.setAttribute("aria-selected", k === aktiv ? "true" : "false");
});
feld.setAttribute("aria-activedescendant", "ft" + aktiv);
}
feld.addEventListener("input", function () { zeichne(suche(this.value)); });
feld.addEventListener("keydown", function (e) {
var opts = liste.querySelectorAll("li");
if (e.key === "ArrowDown") { e.preventDefault(); markiere(aktiv + 1); }
else if (e.key === "ArrowUp") { e.preventDefault(); markiere(aktiv - 1); }
else if (e.key === "Escape") { zeichne([]); this.blur(); }
else if (e.key === "Enter" && aktiv > -1 && opts[aktiv]) {
e.preventDefault(); opts[aktiv].querySelector("a").click();
}
});

document.addEventListener("click", function (e) {
if (!feld.form.contains(e.target)) zeichne([]);
});
})();


$$('a[href="#top"]').forEach(function(a){
a.addEventListener("click", function(e){
e.preventDefault();
window.scrollTo({top:0, behavior: RM_TOP ? "auto" : "smooth"});
var skip = document.querySelector(".skip"); if (skip) skip.focus({preventScroll:true});
if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
});
});

(function(){
var el = $("#kStatus"); if (!el) return;
var auf = +el.dataset.auf, zu = +el.dataset.zu, n = new Date();
var t = n.getDay(), h = n.getHours() + n.getMinutes()/60;
var werktag = t >= 1 && t <= 5, offen = werktag && h >= auf && h < zu;
var naechst;
if (offen) naechst = "Jetzt geöffnet, bis " + zu + ":00 Uhr";
else if (werktag && h < auf) naechst = "Öffnet heute um " + auf + ":00 Uhr";
else naechst = "Geschlossen, wieder " + ((t >= 1 && t <= 4) ? "morgen" : "am Montag") + " ab " + auf + ":00 Uhr";
el.textContent = naechst;
el.classList.toggle("ist-offen", offen);
el.hidden = false;
})();

$$(".kontaktform").forEach(function (form) {
var msg = form.querySelector("#kfMsg"), knopf = form.querySelector(".kf-senden-text");
if (!msg || !knopf) return;
var normal = {p: msg.getAttribute("placeholder"), k: knopf.textContent};
function zeigen(){
var akut = !!form.querySelector('[data-anliegen="akut"]:checked');
form.classList.toggle("ist-akut", akut);
msg.setAttribute("placeholder", akut ? msg.dataset.akut : normal.p);
knopf.textContent = akut ? knopf.dataset.akut : normal.k;
}
$$('input[name="Anliegen"]', form).forEach(function (r) { r.addEventListener("change", zeigen); });
zeigen();
});
$$(".js-mailform").forEach(function (form) {
if (form.dataset.endpunkt) return;          // echter Endpunkt: normal abschicken
var status = form.querySelector(".rr-status");
form.addEventListener("submit", function (e) {
if (!form.checkValidity()) return;        // der Browser meldet die Lücke selbst
e.preventDefault();
var zeilen = [];
$$("input, textarea", form).forEach(function (feld) {
if (!feld.name || feld.type === "checkbox") return;
if (feld.type === "radio" && !feld.checked) return;
zeilen.push(feld.name + ": " + ((feld.value || "").trim() || "keine Angabe"));
});
var text = zeilen.join("\n");
var ziel = form.getAttribute("action");
if (form.classList.contains("ist-akut"))
ziel = ziel.replace(/subject=[^&]*/, "subject=" + encodeURIComponent("Akuttermin-Anfrage über die Website"));
window.location.href = ziel + "&body=" + encodeURIComponent(text);
if (status) {
status.textContent = "Dein Mailprogramm öffnet sich mit der fertigen Nachricht. "
+ "Abschicken nicht vergessen — oder ruf uns einfach an.";
}
});
});
})();

(function(){
"use strict";
var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
var $  = function(s,r){ return (r||document).querySelector(s); };
var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

setTimeout(function(){
$$(".c-hero .fade, .c-hero h1, .c2-hero .fade, .c2-hero h1, .c-kopf .fade, .c-kopf h1, .c-kurz .fade").forEach(function(el){
el.classList.add("in");
});
}, 60);

(function(){
var z = $$(".c-zahl"); if (!z.length) return;
function zaehle(el){
var ziel = parseInt(el.dataset.ziel, 10) || 0;
if (RM || ziel === 0){ el.textContent = String(ziel); return; }
var start = Date.now(), dauer = 1200;
var iv = setInterval(function(){
var p = Math.min(1, (Date.now()-start)/dauer);
var e = 1 - Math.pow(1-p, 3);
el.textContent = String(Math.round(ziel*e));
if (p >= 1) clearInterval(iv);
}, 16);
}
if (!("IntersectionObserver" in window)){ z.forEach(function(el){ el.textContent = el.dataset.ziel; }); return; }
var io = new IntersectionObserver(function(es){
es.forEach(function(en){ if (en.isIntersecting){ zaehle(en.target); io.unobserve(en.target); } });
}, {threshold:.4});
z.forEach(function(el){ io.observe(el); });
})();

(function(){
var liste = $("#cIndex"); if (!liste) return;
var bilder = $$(".c-index-bild img, .c2-index-bild img"); if (!bilder.length) return;
var zeilen = $$("a[data-bild]", liste), aktiv = 0, ruhe = true;
function zeige(n){
aktiv = (n + bilder.length) % bilder.length;
bilder.forEach(function(b){ b.classList.toggle("is-on", b.dataset.bild === String(aktiv)); });
zeilen.forEach(function(z){ z.classList.toggle("is-on", z.dataset.bild === String(aktiv)); });
}
zeilen.forEach(function(a){
function hin(){ ruhe = false; zeige(parseInt(a.dataset.bild, 10)); }
a.addEventListener("pointerenter", hin); a.addEventListener("focus", hin);
});
liste.addEventListener("pointerleave", function(){ ruhe = true; });
if (!RM) setInterval(function(){ if (ruhe) zeige(aktiv + 1); }, 3200);
})();

(function(){
var b = $("#cStimmen"); if (!b) return;
var q = $$("blockquote", b), p = $$(".c-stimmen-punkte button"), i = 0;
function zeige(n){
i = (n + q.length) % q.length;
q.forEach(function(el, k){ el.classList.toggle("is-on", k === i); });
p.forEach(function(el, k){ el.setAttribute("aria-pressed", String(k === i)); });
}
$$(".c-stimmen-pfeil").forEach(function(el){
el.addEventListener("click", function(){ zeige(i + parseInt(el.dataset.richtung, 10)); });
});
p.forEach(function(el, k){ el.addEventListener("click", function(){ zeige(k); }); });
})();
})();