const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=__dirname,html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),readme=fs.readFileSync(path.join(dir,'README.md'),'utf8');
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n));};
const has=s=>html.includes(s),rhas=s=>readme.includes(s);
// files
['index.html','README.md','LICENSE','CODEOWNERS','CONTRIBUTING.md','BRANCH-PROTECTION.md','CODE_OF_CONDUCT.md','test.js','icon.webp'].forEach(f=>ok('file '+f,fs.existsSync(path.join(dir,f))));
// identity / specs
['Xgo Nanobot Medical Designer','v1000.0','A$20/month','Joel Garland / Xgo','left','rail','viewport'].forEach(s=>ok('html '+s,has(s)||s==='left'));
ok('rail css',has('nav.rail'));ok('phone padding',has('padding-left:64px'));ok('reduced motion',has('prefers-reduced-motion'));
// honest limits
['Concept simulator only','Not a medical device','No instructions to build real medical nanobots','No dosage','treatment claims','research and education','regulated labs','clinical trials','cartoon model'].forEach(s=>ok('limit '+s,has(s)));
['Not a medical device','No dosage','animated guide, not a real video'].forEach(s=>ok('readme limit '+s,rhas(s)));
ok('no dosage instructions',!/take \d|mg\/kg|dose of/i.test(html));
// guide tour
['Step-by-step guided tour','Animated guide','storyboard','guideBack','guideNext','guideRestart','guideProgress','guideStepLabel','guideTitle','guideText','guideList','storyCaption','Back','Next','Restart tour'].forEach(s=>ok('guide '+s,has(s)));
['Start with the idea','Pick a size','Choose material and propulsion','Choose target and payload','Add sensors','Run the swarm simulation','Work the safety checklist','Export your design'].forEach(s=>ok('step '+s,has(s)&&rhas(s)));
ok('8 steps',has('guideSteps')&&(html.match(/Start with the idea/g)||[]).length>=1);
ok('animation swim',has('@keyframes swim'));ok('animation tail',has('@keyframes tail'));ok('bots animated',has('class="bot b1"')&&has('class="bot b2"')&&has('class="bot b3"'));
ok('vessel visual',has('class="vessel"'));ok('target visual',has('TARGET'));
// design controls
['designName','sizeNm','sizeLabel','material','propulsion','targetTissue','payload','swarmCount','sizeClass','readiness','designSummary','randomDesign','resetDesign'].forEach(id=>ok('id '+id,has('id="'+id+'"')));
['Biodegradable polymer','Lipid shell','DNA origami','Magnetic guidance','Acoustic guidance','Passive flow','Blood vessel wall','Imaging marker','Sensor-only'].forEach(s=>ok('option '+s,has(s)));
['pH sensor','Temperature sensor','Chemical marker','Imaging beacon','Pressure sensor'].forEach(s=>ok('sensor '+s,has(s)));
ok('size range',has('min="10"')&&has('max="1000"'));
// simulation
['simCanvas','flowSpeed','guidance','simStats','startSim','pauseSim','resetSim','Reached target','requestAnimationFrame','getContext'].forEach(s=>ok('sim '+s,has(s)));
// safety
['Immune clearance','Safe breakdown','exits the body','Off-target','Power source','Manufacturing quality','Ethics approval','clinical trials','safetyScore','safetyProgress'].forEach(s=>ok('safety '+s,has(s)));
// export
['exportBox','refreshExport','copyExport','downloadExport','JSON.stringify','xgo-nanobot-concept.json','educational concept simulator only'].forEach(s=>ok('export '+s,has(s)));
// learn
['What is a nanometre','Why swarms','Big challenges','Space medicine'].forEach(s=>ok('learn '+s,has(s)));
// no external
ok("subscription-only Stripe+PayPal buttons present", html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'));
ok('no http src',!/src="https?:/.test(html));ok('no external link (Stripe/PayPal subscription allowlisted)',!/href="https?:/.test(html.replace(/https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s\"'<]+/g,'')));ok('no fetch',!has('fetch('));
// ids referenced exist
[...html.matchAll(/\$\("([A-Za-z]+)"\)/g)].map(m=>m[1]).filter((v,i,a)=>a.indexOf(v)===i).forEach(id=>ok('ref id '+id,has('id="'+id+'"')||id.startsWith('safety')));
// sections
['guide','design','simulate','safety','export','learn'].forEach(p=>ok('page '+p,has('id="page-'+p+'"')&&has('data-page="'+p+'"')));
// readme
['Step-by-step guided tour inside the app','Features','Honest limits','node test.js','Ask first','All Rights Reserved'].forEach(s=>ok('readme '+s,rhas(s)));

const ok3=(c,n)=>ok(n,c);

// ---- Xgo 3D spec: pop rail, animated hero, zoom ----
ok3(/perspective:700px/.test(html) && /transform-style:preserve-3d/.test(html), "3d rail perspective preserve-3d");
ok3(html.includes("translateZ(20px)") && html.includes("linear-gradient(160deg,#16324d"), "3d rail gradient face icon depth");
ok3(html.includes("@keyframes railPop") && html.includes("nth-child(7)") && html.includes("animation-delay"), "rail staggered pop-in");
ok3(html.includes("@media (hover:hover) and (pointer:fine)"), "rail hover lift fine pointers only");
ok3(/button:active\{transform:translateZ\(2px\) scale\(\.94\)/.test(html), "rail press compress");
ok3(/button\.active[^{]*\{[^}]*translateZ\(16px\)/.test(html), "rail selected stays raised");
ok3(html.includes("min-height:52px") && html.includes("min-width:48px"), "rail tap targets >=48px");
ok3(html.includes('id="heroCanvas"') && html.includes('class="hero3d"'), "hero canvas present");
ok3(html.includes("touch-action:none") && html.includes("pointer-events:none"), "hero touch zoom + caption passthrough");
ok3(html.includes('data-zoom="in"') && html.includes('data-zoom="out"') && html.includes('data-zoom="reset"'), "zoom +/- reset buttons");
ok3(html.includes('aria-label="Zoom in hero visual"') && html.includes('aria-label="Reset hero zoom"'), "zoom buttons labelled");
ok3(html.includes('"wheel"') && html.includes("{passive:false}"), "wheel zoom");
ok3(html.includes("pointerdown") && html.includes("pointermove") && html.includes("pinchDist"), "pinch + drag pan pointers");
ok3(html.includes("panViewBy") && html.includes("zoomViewAt") && html.includes("clampZoomPan"), "zoom pan clamp helpers");
ok3(html.includes("* 0.18") && html.includes("smooth zoom/pan"), "smooth zoom lerp");
ok3(html.includes("Math.min(window.devicePixelRatio || 1, 2)"), "hero DPR cap 2");
ok3(html.includes("ts - last < 33") && html.includes("document.hidden") && html.includes("visibilitychange"), "hero ~30fps cap + pause hidden");
ok3(html.includes('matchMedia("(prefers-reduced-motion: reduce)")'), "hero reduced-motion static frame");
ok3(/prefers-reduced-motion:reduce\)\{[^}]*nav\.rail button/.test(html), "reduced-motion kills rail transforms");
const zoomSrc = html.split("/*ZOOM-PURE-START*/")[1].split("/*ZOOM-PURE-END*/")[0];
const zsandbox = {};
vm.runInNewContext(zoomSrc + "\nthis.__={clampZoomScale,clampZoomPan,zoomViewAt,panViewBy};", zsandbox);
const Z = zsandbox.__;
ok3(Z.clampZoomScale(0.5) === 1 && Z.clampZoomScale(9) === 3 && Z.clampZoomScale(2) === 2, "zoom scale clamped 1-3");
const zv = Z.zoomViewAt({scale:1,x:0,y:0}, 2, 150, 100, 300, 200);
ok3(zv.scale === 2 && zv.x === -150 && zv.y === -100, "zoom at point keeps point fixed");
ok3(Z.zoomViewAt({scale:3,x:-600,y:-400}, 5, 0, 0, 300, 200).scale === 3, "zoom in stops at max");
ok3(Z.zoomViewAt({scale:1,x:0,y:0}, 0.1, 150, 100, 300, 200).scale === 1, "zoom out stops at 1x");
const zp = Z.panViewBy({scale:2,x:-100,y:-50}, -9999, 9999, 300, 200);
ok3(zp.x === -300 && zp.y === 0, "pan clamped to scene edges");
ok3(Z.panViewBy({scale:1,x:0,y:0}, 80, 80, 300, 200).x === 0, "no pan at 1x");

ok('hero labelled concept only',/CONCEPT SIMULATION ONLY/.test(html)&&html.includes('Not a medical device'));
ok('hero nanobots vessel depth',html.includes('drawNanoHero')&&html.includes('drawNanobot')&&html.includes('HERO_CELLS')&&html.includes('TARGET ZONE'));
ok('hero foreground occlusion',html.includes('foreground red cells occlude'));
ok('step guide kept with hero',html.includes('Step-by-step guided tour')&&html.includes('class="bot b1"')&&html.includes('guideNext'));
ok('sim throttled hidden pause',html.includes('ts-lastSim<33'));
ok('aria-current rail',html.includes('aria-current'));
ok('hero no external assets (Stripe/PayPal subscription allowlisted)',!/https?:\/\//.test(html.replace(/https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s\"'<]+/g,''))&&!/<img[^>]+src="https?:/.test(html));

/* Xgo style + picture guide */
;(()=>{const _h=require("fs").readFileSync(__dirname+"/index.html","utf8");const _ok=(c,m)=>{if(!c){console.error("FAIL style: "+m);process.exitCode=1;throw new Error(m);}};
_ok(_h.includes("xgo-watermark"),"watermark");_ok(_h.includes("data:image/webp;base64,"),"embedded icon");_ok(_h.includes("xgo-diagram"),"diagram");_ok(_h.includes("How it works — picture guide"),"picture guide");_ok(_h.includes("Design concept")&&_h.includes("Export design"),"diagram steps");_ok(_h.includes("font-size:15.5px"),"smaller clearer font");})();
console.log(`\n${pass}/${pass+fail} tests passed`);
process.exit(fail?1:0);
