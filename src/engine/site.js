/* The scroll engine: Codex's page script (2mv Studio v22 · Oak & Aluminium), inside one function.
   React draws the page (src/sections/*.tsx) from the lists in src/data/site.ts; startSite() then brings it to life:
   the team walking in, the scroll through the five rooms, the film landing on the canvas board, the tabs, the folder,
   the reviews, and the canvas demo behind "start free". It finds its parts by class name and moves them itself,
   so those screens have no React state. The few parts it draws again while it runs (the proof line, the brief,
   the folder's page, a plan's price, the template library) read the same lists.
   The lines that draw the whole page were taken out: that is the components' job now.
   Lines changed for this project are marked "react:". */
import { files, movieUrls, workspaceUrl, brand } from './files.js';
import { initialFinish, surfaceSrc, vistaPreview } from '../sections/tour/finish';
import { createTakes } from '../sections/story/takes';
import { KIND_ROOMS, SETS, kindNow } from '../sections/story/kind';
import { shots, scriptCues, banter, promiseLine, roomHeadings, guests, proofQuestion, trustStyles, studioTeam, originalViews, templateLibrary, comparison, rooms, navTypes, facts, audiences, folders, briefChoices, hookTexts, openingIDs, conceptLines, painNotes, reels, tourLines } from '../data/site';

/* the canvas demo checks the kind of each file it is handed, so the kind is set from the file's ending, whatever the server says */
const KIND = { mp4: 'video/mp4', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const asBlob = url => fetch(url).then(r => r.blob()).then(b => new Blob([b], { type: KIND[url.split('.').pop()] || b.type }));
const asData = url => asBlob(url).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }));
let page; const workspace = () => page ||= fetch(workspaceUrl).then(r => r.text());

// Set the finish before React mounts the rooms so their first layout uses the right backdrop.
document.documentElement.dataset.roomStyle=initialFinish

export function startSite() {
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)]
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const play='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4.6Q6 2.5 7.9 3.6L21 11Q22.7 12 21 13L7.9 20.4Q6 21.5 6 19.4Z"/></svg>'
const chevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
const action=(copy='try canvas',attr='data-start',cls='')=>'<button class="go '+cls+'" '+attr+'>'+copy+'<i>'+arrow+'</i></button>'
let title='my $2 luxury vacation'

const offer=()=>[title,'Make a bathtub look like a private pool. Save the reveal for the final shot.',0,shots.map(x=>x[1])]
const movies=movieUrls /* react: the two films are files (public/media/movie-0.mp4, movie-1.mp4) */
let srcMovie=movies[0]
const image=(n,cls='')=>'<img alt="" draggable="false" class="'+cls+'" src="'+files[n]+'">'
const cut=(cls,loop=false)=>'<video class="'+cls+'" playsinline preload="auto" '+(loop?'muted loop':'')+' poster="'+files.f0+'" src="'+srcMovie+'"></video>'
const cta=(small=false)=>action('try canvas','data-start',small?'small':'')

// Benchmarks describe 2mv's accounts in aggregate. Showcase clips illustrate
// formats and are not linked to individual performance records.
const firstProof=()=>Math.max(0,Math.min(4,Math.floor(Number(new URLSearchParams(location.search).get('proof'))||2)-1))
function proofSamples(ids,inline=false){
 return ids.map(id=>{
   const r=reels.find(v=>v[0]===id)
   const seconds=files['seconds'+id], stamp=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
   return `<button type="button" class="proofSample" data-proof-clip="${id}" aria-label="Play ${r[1]} example, ${stamp}" aria-haspopup="dialog">
      ${image('cover'+id)}<span class="proofStamp" aria-hidden="true">${play}${inline?'':stamp}</span></button>`
 }).join('')
}
function proofPlatforms(){
 const logoPaths=[
 ['TikTok','<path fill="currentColor" d="M14 2h3.35a5.28 5.28 0 0 0 5.1 5.25v3.44a8.78 8.78 0 0 1-5.1-1.67v6.66a6.33 6.33 0 1 1-7.53-6.21v3.56a2.88 2.88 0 1 0 4.18 2.58Z"/>'],
 ['Instagram Reels','<g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.45" y="2.45" width="19.1" height="19.1" rx="5.75"/><path d="M3 8.5h18M6.45 2.55l3.5 5.8m3.2-5.8 3.55 5.8"/></g><path d="M10.3 11.8q0-.85.8-.45l4.9 2.8q.7.48 0 .95l-4.9 2.8q-.8.4-.8-.5Z" fill="currentColor"/>'],
 ['YouTube Shorts','<path fill="currentColor" fill-rule="evenodd" d="m14.55 1.32-9.3 5.2a4.62 4.62 0 0 0 .83 8.4 4.58 4.58 0 0 0 4.15 7.7l8.94-5.12a4.68 4.68 0 0 0-.79-8.49 4.68 4.68 0 0 0-3.83-7.69Zm-4.6 7.85 5.65 3.02-5.65 2.99Z"/>']
 ]
 return '<span class="supportedMarks">'+logoPaths.map(([name,d])=>'<svg role="img" viewBox="0 0 24 24" aria-label="'+name+'"><title>'+name+'</title>'+d+'</svg>').join('')+'</span>'
}
function proofContent(i){
 const [reach,followers,spend]=facts.proof.map(([n])=>n)
 const own='Proven on 2mv’s own accounts.'
 const friend=['a21','a21','a71','a51','a30'][i]
 const host='<i class="handoffSender" aria-hidden="true"></i>'
 const toy='<i class="handoffDuck" aria-hidden="true"></i>'
 const guest='<i class="handoffFriend" aria-hidden="true">'+image(friend)+'</i>'
 const actors='<span class="handoffGroup">'+host+toy+guest+'</span>'
 const metric=(num,desc)=>`<div><dt data-rise>${desc}</dt><dd data-rise>${num}</dd></div>`
 const metrics=metric(reach,'organic views')+metric(followers,'followers')+metric(spend,'ad spend')
 const next=`<a class="duckNext" href="#brief">See 2mv’s playbook in action ${arrow}</a>`
 switch(i){
  case 0:return `<div class="proofType">
    <h2 data-rise>${own}</h2>
    <dl class="proofNumbers">${metrics}</dl>
    <div class="typeRelay">${actors}</div>
    <p class="typeCaption" data-rise>2mv built its own playbook. Now it’s working for you.</p>
   </div>`
  case 1:return `<div class="proofInline">
    <h2>
      <span data-rise>${proofQuestion[0]}</span>
      <span class="inView" data-rise>${proofQuestion[1]} <span class="inlineSamples" role="group" aria-label="Example videos">${proofSamples([2,10,9],true)}</span></span>
    </h2>
    <div class="proofRelay">${actors}${next}</div>
   </div>`
  case 2:return `<div class="proofStrip">
    <div class="stripByline">${host}${toy}<h2 data-rise>${own}</h2>${guest}</div>
    <dl class="proofNumbers">${metrics}${metric(proofPlatforms(),'supported platforms')}</dl>
   </div>`
  case 3:return `<div class="proofEditorial">
    <h2>
     <span data-line>2mv earned <mark>${reach}</mark> organic views.</span>
     <span data-line>Without spending a dollar on ads.</span>
     <span data-line>2mv brings that playbook to you.</span>
    </h2>
    <div class="editorialSign"><p data-line>Tested on 2mv’s own accounts.</p>${actors}</div>
   </div>`
  case 4:return `<div class="proofSocial">
   <div class="socialHeader">
    <h2><span class="accountIcon" aria-hidden="true">${brand}</span><span>2mv Studio<small>Results across 2mv accounts</small></span></h2>
    <dl>${metrics}</dl>
   </div>
   <div class="proofGrid" role="group" aria-label="Short video examples">${proofSamples([9,10,2,12,7,11])}</div>
   <div class="socialNote"><span>Sample clips</span>${actors}<a href="#examples">Browse templates ${arrow}</a></div>
  </div>`
 }
}

// Character ids belong to the shared portrait library. Seats are in layer order.

const isDay=()=>document.documentElement.dataset.theme==='light'

// Keyed by the source clip ID, independent of the carousel and scan order.
// Supply a non-negative integer from the original post to replace each demo count.
function originalCount(id){
 const original=originalViews[id],demo=!Number.isSafeInteger(original)||original<0
 const n=demo?templateLibrary.find(item=>item[0]===id)?.[2]:original
 const value=n===undefined?'—':new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n)
 return {demo,value}
}
function templateCard(id){
 const [,title]=templateLibrary.find(t=>t[0]===id)
 const {value,demo}=originalCount(id)
 const views=value+(demo?' sample':' original')+' views'
 return '<div class="viralCard"><button type="button" class="viralPoster" data-preview-id="'+id+'" aria-label="Play '+title+', '+views+'" aria-haspopup="dialog">'+image('cover'+id)+'</button>'+
  '<div class="templateFoot"><strong>'+title+'</strong><span class="libraryViews">'+play+value+'</span>'+
  '<button type="button" data-template-id="'+id+'" aria-label="Use this template · '+title+'">Use</button></div></div>'
}
const metricNote=ids=>ids.some(id=>originalCount(id).demo)?'Sample view counts':'Original video views'
const lineIcon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">'+path+'</svg>'
const replayIcon=lineIcon('<path d="M3 5v6h6m-6 0a9 9 0 1 1 3 8"/>')
const pauseGlyph='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1.3"/><rect x="14" y="4" width="4.5" height="16" rx="1.3"/></svg>'




const reviewQuery=new URLSearchParams(location.search)
const briefButton=()=>'<a href="#team" class="hire">Meet Your Viral Team '+arrow+'</a>'
function ownerScene(){
 return '<div class="attachment shop"><img class="owner" src="'+files.shop+'" alt="A toy seller looks at her phone with a duck on her palm."><i class="duckSpot"></i></div>'
}
function briefScene(key){
 if(openingIDs.includes(key))return painScene(key)
 if(key==='story')return '<div class="sellerScene">'+ownerScene()+
    '<div class="sellerLine"><h2>Can 2mv<br>make this<br>$2 duck<br>go viral?</h2><p>2mv finds the story behind your product.</p>'+briefButton()+'</div></div>'
 if(key==='camera')return '<div class="cameraScene"><div class="contactPrints">'+
   '<div class="proofPrint">'+image('bare26')+'</div><div class="proofPrint">'+image('bare9')+'</div>'+
   '<div class="viewfinder"><div class="phoneLens"></div><div class="cameraGrid"><i class="duckSpot"></i></div>'+
   '<div class="lensBar"><span class="lastShot">'+image('bare2')+'</span><button class="snapPhoto" aria-label="Take another duck photo" title="Take another duck photo"></button><span class="takeNumber">06</span></div></div></div>'+
   '<div class="cameraLine"><h2>Camera roll full.<br><span>Still no idea <br>what to post.</span></h2><p>2mv picks a hook and turns your photos into a video worth sharing.</p>'+briefButton()+'</div></div>'
 if(key==='chat')return `<div class="chatScene">
   <h2><span>Can 2mv use the same playbook</span> to make this $2 duck go viral?</h2>
   <div class="messagePair">
     <div class="sellerAsks">
       <div class="sellerThread">
         <div class="chatQuestion">
           <div class="chatPhoto" role="img" aria-label="duck.jpg, a yellow rubber duck"><i class="duckSpot"></i></div>
           <p>My product looks great on camera, but people scroll right past it.</p>
         </div>
         <p class="chatRequest">Can 2mv make a video people want to share?</p>
       </div>
       <span class="sellerFace" role="img" aria-label="Toy seller"></span>
     </div>
     <div class="studioReplies"><i class="purpleSpot" role="img" aria-label="2mv"></i><p>On it.</p></div>
   </div>
   ${briefButton()}
 </div>`
 return '<div class="prompt"><h2>I have something<br> to promote,<span>but I don’t know<br> what to show.</span></h2><p>2mv finds the idea, writes the script<br>and makes your video.</p>'+briefButton()+'</div>'+ownerScene()
}
const entryForm=()=>'<form class="newLink"><input type="text" placeholder="paste a product link" aria-label="Product link" required maxlength="1000" autocomplete="url" inputmode="url"><button aria-label="Start free with your product link">start free '+arrow+'</button></form>'
let variant=0
function switchCut(n){
 variant=n
 title=n?'guess where I am':'my $2 luxury vacation'
 shots[0][1]=hookTexts[n]
 shots[0][2]=n?'Start on the duck’s face. Pull back just enough to see the water.':'Open tight on the duck in turquoise water. Keep the edges of the tub out of frame.'
 srcMovie=movies[n]
}
const exploration=reviewQuery.has('explore')
const choice=reviewQuery.get('brief')
const firstBrief=openingIDs.includes(choice)?choice:exploration?openingIDs[Number(reviewQuery.get('v'))-1]||'feed':Object.hasOwn(briefChoices,choice)?choice:'chat'
function painScene(key){
 const mark='<i class="duckSpot"></i>'
 const pic=(n,c)=>`<div class="pic" style="--tint:${c}">${image('bare'+n)}</div>`
 const work={
  feed:()=>`<button class="phoneFeed" aria-label="Scroll past the product post" data-try>
    <span class="feedPost">${image("bare3","postDuck")}<strong>The $2 duck.</strong><small>new in store</small></span>
    ${mark}<span class="otherPost">${image('cover9')}<strong>One more take.</strong></span>
    <span class="swipeHint">↑ &nbsp;swipe up</span></button>`,
  blank:()=>`<div class="blankPage"><div class="promptBox">
   <span class="promptFile">${mark}</span>
   <input type="text" aria-label="Try a video prompt" maxlength="90" placeholder="Describe your video…" autocomplete="off">
   <button data-try aria-label="Preview a different prompt">${replayIcon}</button>
   </div><div class="promptDetail"><span>duck.jpg</span><span>try another prompt ↑</span></div></div>`,
  pile:()=>`<button class="draftStack" data-try aria-label="Flip through the drafts">
    ${pic(27,'#ffdeb4')}${pic(13,'#d9d3ff')}<div class="pic lastPic">${mark}<small>duck_final_v7.mov</small></div>
    <span>${replayIcon} flip through drafts</span></button>`,
  drop:()=>`<div class="retention"><div class="chartHead"><span>Audience retention</span><small>illustration</small></div>
    <div class="chartLine"><svg viewBox="0 0 400 135" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fall" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#b9ed5d"/><stop offset="1" stop-color="#e6ffb9" stop-opacity="0"/></linearGradient></defs>
     <path d="M0 4 C60 4 60 92 134 98 S340 117 400 120 V135 H0Z" fill="url(#fall)"/>
     <path class="chartPath" d="M0 4 C60 4 60 92 134 98 S340 117 400 120" stroke="#202424" stroke-width="2" fill="none"/></svg>
    <div class="needle"><b>1.0s</b></div></div><div class="chartPic">${mark}</div>
    <input aria-label="Scrub the audience illustration" type="range" min="0" max="60" value="10"></div>`,
  edit:()=>`<div class="questions">${conceptLines.map(([label],i)=>`<button data-question="${i}" aria-pressed="${i===0}">${i===0?'<div class="pic">'+mark+'</div>':pic([0,9,28,0][i],['','#eddaff','#ffdbcc','#d9eacf'][i])}<span>${label}</span></button>`).join('')}</div><strong class="storyQuestion" aria-live="polite">${conceptLines[0][1]}</strong>`
 }
 const [a,b,note]=painNotes[key]
 return `<div class="pain pain-${key}"><h2><span>How can 2mv help</span><br>your product go viral?</h2>
  <div class="painBody">${work[key]()}${a?`<div class="painNote"><strong>${a}<br>${b}</strong><p>${note}</p></div>`:`<p>${note}</p>`}</div>${briefButton()}</div>`
}
const sitePlans=reviewQuery.get('plans')==='site'



const heartIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 5.6c-2.3-2.4-6.1-1.9-8.5.9-2.4-2.8-6.2-3.3-8.5-.9-2.2 2.2-2.1 5.8.4 8.4l8.1 7.3 8.1-7.3c2.5-2.6 2.6-6.2.4-8.4Z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7"/></svg>'

const box=$('#lightbox'), ease=t=>t*t*(3-2*t)
const lerp=(a,b,f)=>a+(b-a)*f
const imagePool=Object.keys(files).filter(n=>n[0]==='a').map(n=>{const img=new Image();img.src=files[n];return img})
function install(root){
 const q=s=>$(s,root),qa=s=>$$(s,root)
 const ac=new AbortController(),listen=(el,evt,fn,opts={})=>el.addEventListener(evt,fn,{...opts,signal:ac.signal})
 const start=performance.now(),hero=q('.hero'),tour=q('.tour'),rail=q('.rail'),roomsEls=qa('.room')
 let id,now=0,last=-1,currentRoom=-1,hook=0,rawX=.5,rawY=.5,x=.5,y=.5,drag=false,yaw=0,speed=0,originX=0
 let lastKnock=-9,over=null,seen=new Set(),handoff=-1,speaking=[],inside=false
 const cast=qa('.puppet').map((el,j)=>{
   let a={el,body:$('.body',el),img:$('img',el),bubble:$('.bubble',el),room:roomsEls.indexOf(el.closest('.room')),isHero:!!el.closest(".landingTeam"),id:+el.dataset.who,init:+el.dataset.dir,face:+el.dataset.dir,bob:0,r:0,j,bounce:-8,talk:-1}
   if(a.room>=0){el.tabIndex=-1;el.setAttribute('aria-hidden','true')}
   el.actor=a
   return a
 })
 const team=cast.filter(a=>a.isHero),crew=roomsEls.map((_,i)=>cast.filter(a=>a.room===i))
 const kicker=q('.tracker b'),tabButtons=qa('.tabs [data-room]'),quote=q('.quote'),shine=q('.strobe'),strip=q('.strip b')
 const active=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)),{rootMargin:'110px'})
 ;[hero,tour,q('#premiere')].forEach(el=>active.observe(el))
 function turn(a,dir){
   if(!a||a.face===dir)return
   a.face=dir
   a.img.src=files['a'+a.id+dir]
 }
 function talk(a,msg,wait=0,duration=1.62){
   if(!a)return
   speaking.push({a,msg,wait:now+wait,duration})
 }
 function answer(){
   speaking=speaking.filter(({a,msg,wait,duration})=>{
     if(now<wait)return true
     a.bounce=now;a.talk=now+duration;a.bubble.textContent=msg
     a.el.classList.add('talking')
     a.bubble.style.translate='0'
     const r=a.bubble.getBoundingClientRect(),b=a.room<0?{left:0,right:innerWidth}:roomsEls[a.room].getBoundingClientRect()
     let shift=Math.max(0,b.left+9-r.left)-Math.max(0,r.right-b.right+9)
     a.bubble.style.translate=shift+'px 0';a.bubble.style.setProperty('--bubble-shift',shift+'px')
     return false
   })
 }
 function hello(a){
   speaking.length=0
   cast.forEach(b=>{b.talk=-1;b.el.classList.remove('talking')})
   if(a.el.closest(".invitation"))return talk(a,"you’re up!")
   if(a.el.matches('.member')){speakAt(a);return}
   if(a.el.matches('.closer'))return talk(a,'that’s a wrap!')
   talk(a,['i’ll direct.','he’s ready.','i’ll find the hook.','i’ll cut it.','camera’s ready.'][a.id]||'on it.')
 }
 function knock(room,e){
   const rect=room.getBoundingClientRect(),i=roomsEls.indexOf(room)
   const px=e?.detail&&room.contains(e.target)?e.clientX-rect.left:rect.width/2,py=e?.detail&&room.contains(e.target)?e.clientY-rect.top:rect.height*.5
   const ripple=$('.ripple',room)
   ripple.style.cssText='left:'+px+'px;top:'+py+'px'
   if(!reduce.matches)ripple.animate([{opacity:0,scale:.11},{opacity:1,scale:.31,offset:.15},{opacity:0,scale:1.6}],{duration:640,easing:'ease-out'})
   lastKnock=now
   const distance=a=>{const r=a.el.getBoundingClientRect();return Math.hypot(r.left+r.width*.5-rect.left-px,r.top+r.height*.5-rect.top-py)};silence=now+3.2;const sorted=crew[i].slice().sort((a,b)=>distance(a)-distance(b))
   speaking.length=0
   cast.forEach(a=>{a.talk=-1;a.el.classList.remove('talking')})
   if(i===0)return voiceLine(portraits.findIndex(p=>p.member===sorted[0]))
   sorted.forEach((a,j)=>a.bounce=now+.13*j)
   talk(sorted[0],['oh, hi!','caught the hook!','a knock?','shh… rolling!','want a sneak peek?'][i],0,1.4)
   talk(sorted[1],['on it.','rewind that.','write that down.','cut!','play it back.'][i],innerWidth<720?1.35:.78,1.4)
 }
 let entered=0,travelStep=0,assembled=false,released=false
 function setRoom(idx){
   if(idx===currentRoom)return
   currentRoom=idx;
   pin.dataset.scene=idx
   tabButtons[idx].classList.add('visited')
   silence=-1
   cast.filter(a=>a.room>=0).forEach(a=>{a.talk=-1;a.el.classList.remove('talking')})
   speaking=speaking.filter(s=>s.a.room<0)
   entered=now;kicker.textContent='0'+(1+idx)
   q('.roomhead h2').textContent=roomHeadings[idx]
   tabButtons.forEach((b,j)=>{b.setAttribute('aria-pressed',idx===j);$('.knock',roomsEls[j]).tabIndex=idx===j?0:-1})
   roomsEls.forEach((room,j)=>room.inert=idx!==j)
   study.inert=idx!==1
   q('.writingDesk').inert=idx!==2
   if(idx===1)restartStudy(guiding)
   else setScanPlayback(false)
   if(idx===2)resetScript()
   if(idx>0&&!reduce.matches){
     const lines=[[],['let’s look.','save the reveal.'],['why stay?','let him talk!'],['a little to the left.','looking good.'],['show the ending?','don’t spoil it!']][idx]
     talk(crew[idx][0],lines[0],idx===1?1.18:.45,1.45)
     talk(crew[idx][1],lines[1],idx===1?4.45:2.02,1.71)
   }
   if(idx===0){pitchStart=now;meetings.delete(q(".insideRoom"))}
   if(!guiding&&idx!==1)subtitle.textContent=tourLines()[idx]
   quote.innerHTML='<button data-knock class="tapGlass">knock on the glass</button>'
   if(idx===1)quote.innerHTML='<button class="replayRefs">'+replayIcon+' replay selection</button>'
   if(idx===4)quote.innerHTML='<button class="watchCut" data-next>'+play+'watch premiere</button>'
   if(!reduce.matches)quote.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:280})
 }
 function goRoom(n,instant=false){
   if(n<0&&location.hash==='#tour')try{history.replaceState(history.state,'','#team')}catch{}
   if(n<0||n>4)return q(n<0?'#team':'#premiere').scrollIntoView({behavior:reduce.matches?'instant':'smooth'})
   const distance=tour.offsetHeight-q('.tourpin').offsetHeight
   scrollTo({top:tour.offsetTop+distance*(.055+n*.89/4),behavior:instant||reduce.matches?'instant':'smooth'})
 }
 listen(q('.tabs'),'keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||!tabButtons.includes(e.target))return
   const i=tabButtons.indexOf(e.target),last=tabButtons.length-1
   const n={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(last,i+1),Home:0,End:last}[e.key]
   if(n===undefined)return
   e.preventDefault()
   stopGuide()
   tabButtons[n].focus({preventScroll:true})
   goRoom(n,true)
 })

 const guideBtn=q('.guide'),subtitle=q('.subtitle')
 let guiding=false,guideStart=0,chapter=-1,utterance,wallStart=0
 // One upward pass, followed by two selectable rows.
 const study=q('.study'),roll=q('.refRoll'),ray=q('.scanRay'),tiles=qa('button.refTile')
 const defaults=comparison.map(c=>c.id),selected=new Set()
 const sourceIndex=id=>reels.findIndex(r=>r[0]===id)
 let customRefs=false,lastScan=-1,settled=false
 const selectionLabel=()=>selected.size===0?'Select a clip to add it to your references.':selected.size===1?'One reference selected. Open it to see the idea.':selected.size+' references selected. Open them to explore each idea.'
 function drawRefs(){
   for(const el of tiles)el.setAttribute('aria-pressed',selected.has(+el.dataset.source))
   study.classList.toggle('picked',selected.size>0)
 }
 function setScanPlayback(on){
   if(!on)roll.style.willChange='auto'
 }
 const shortlist=q('.shortList')
 function showPicks(visible){
   study.classList.toggle('showPicks',visible)
   shortlist.inert=!visible
   roll.inert=visible
 }
 function restartStudy(reset=false){
   showPicks(false)
   roll.classList.remove('showLastRow')
   if(reset)customRefs=false
   if(!customRefs)selected.clear()
   lastScan=-1;settled=false;wallStart=(performance.now()-start)/1000
   roll.style.willChange='transform'
   drawRefs()
   if(!guiding)subtitle.textContent=customRefs?selectionLabel():promiseLine
   analyze(now)
 }
 function endScan(){
   if(!settled){wallStart=now-6;analyze(now)}
 }
 function analyze(t){
   if(currentRoom!==1)return
   if(!settled){
     const k=reduce.matches||customRefs?6:Math.max(0,now-wallStart)
     const p=clamp((k-.2)/2.85),progress=1-Math.pow(1-p,2.2)
     roll.style.transform='translate3d(0,'+(-200/3*progress)+'%,0)'
     const pass=clamp((k-.55)/3.68)
     ray.style.top=pass*100+'%'
     ray.style.opacity=reduce.matches||customRefs?0:Math.min(1,pass*12,(1-pass)*10)
     const count=+(k>3.04)+ +(k>3.39)+ +(k>3.74)
     if(lastScan!==count){
       lastScan=count
       if(!customRefs){
         for(const id of defaults.slice(0,count))selected.add(id)
         drawRefs()
         if(count&&!reduce.matches)crew[1][count%2].bounce=now
       }
     }
     if(k>=4.24){
       settled=true;setScanPlayback(false)
       if(!guiding&&!customRefs){
         subtitle.textContent='2mv found three viral templates that save the surprise for the last shot.'
         if(!roll.contains(document.activeElement))showPicks(true)
       }
     }
   }
   crew[1].forEach((a,l)=>pose(a,l?1:2,t,(l?-4:4)*Math.cos(t*1.75)))
 }
 tiles.forEach((el,index)=>{
   // Let pointer clicks finish before moving the card beneath the pointer.
   const revealRow=()=>roll.classList.toggle('showLastRow',index>=tiles.length/2)
   listen(el,'focus',()=>{
     endScan();showPicks(false)
     if(el.matches(':focus-visible'))revealRow()
   })
   listen(el,'click',()=>{
     stopGuide();endScan();showPicks(false);revealRow()
     const id=+el.dataset.source
     if(selected.has(id))selected.delete(id)
     else selected.add(id)
     customRefs=true
     subtitle.textContent=selectionLabel()
     if(crew[1][1].el.classList.contains('talking'))crew[1][1].talk=-1
     drawRefs()
   })
 })
 listen(quote,'click',e=>{if(e.target.closest('.replayRefs')){stopGuide();restartStudy(true)}})
 listen(tabButtons[1],'click',()=>{if(currentRoom===1)restartStudy(true)})
 // Something else is promoted (story/kind.ts): the room on stage starts over with it. What was ticked on the
 // research wall is forgotten in any room: the same places now hold other posts.
 listen(document,'2mv-kind',()=>{customRefs=false;selected.clear();if(currentRoom===1)restartStudy(true);else{drawRefs();if(currentRoom===2)resetScript()}})
 function showReferences(){
   stopGuide();endScan()
   const why={2:'A face fills the frame. Pull back to reveal a city.',10:'A rustle in the grass. A tail appears, then a puppy.',11:'The cart fills up. Only the last shot gives away the brand.'}
   const items=Array.from(selected,id=>{
     const i=sourceIndex(id),[,label,line]=reels[i],match=comparison.find(c=>c.id===id)
     return '<button class="pickNote" data-watch="'+i+'">'+image(match?match.seq[0]:'cover'+id)+'<span><b>'+label+'</b>'+ (why[id]||line)+'</span>'+play+'</button>'
   }).join('')
   const teamPicks=selected.size===3&&defaults.every(id=>selected.has(id))
   openView('newProject referenceNote studioSheet',closeIcon+'<h3>'+(teamPicks?'why these three?':'your references.')+'</h3><p>'+(teamPicks?'2mv spotted the same trick in all three clips. Hide one detail until the last shot. In this video, the private pool turns out to be a bathtub.':selected.size?'Choose a clip to watch it and try its format in Canvas.':'Tap a clip on the wall to select it, or replay the team’s picks.')+'</p>'+items+
    '<button class="changeRefs">Change selection</button><button class="runScan">'+replayIcon+' Replay selection</button>')
   $$('[data-watch]',box).forEach(btn=>btn.onclick=()=>fullReel(+btn.dataset.watch,false,true))
   $('.changeRefs',box).onclick=()=>{box.close();customRefs=true;showPicks(false);subtitle.textContent=selectionLabel()}
   $('.runScan',box).onclick=()=>{box.close();restartStudy(true)}
 }
 if(!vistaPreview)listen(q('.sourceLink'),'click',showReferences)
 const cueButtons=qa('.scriptCue'),noteText=cueButtons.map(el=>$('span',el)),draft=q('.draft'),pauseDraft=q('.holdPen'),art=q('.scriptPreview img')
 const storyboard=qa('.scriptPreview .boardShot')
 let penStart=0,freezeAt=null,chosenLine=-1,penState=''
 const writingDuration=9.25,writingLead=1.65,writingStep=(writingDuration-writingLead)/scriptCues.length
 function resetScript(manual=false){
   penStart=now+.14;freezeAt=reduce.matches&&!manual?writingDuration:null;chosenLine=-1;penState=''
   drawScript(now)
 }
 function penTime(){return freezeAt??clamp(now-penStart,0,writingDuration)}
 listen(q('.reWrite'),'click',()=>{stopGuide();resetScript(true)})
 listen(pauseDraft,'click',()=>{
    stopGuide()
    if(penTime()>=writingDuration)return resetScript(true)
    if(freezeAt===null)freezeAt=penTime()
    else{penStart=now-freezeAt;chosenLine=-1;freezeAt=null}
    drawScript(now)
 })
 cueButtons.forEach((btn,i)=>listen(btn,'click',()=>{
   stopGuide();chosenLine=i;freezeAt=writingDuration;drawScript(now)
 }))
 function drawScript(t){
   const timer=penTime(),done=timer>=writingDuration
   const writingPosition=(timer-writingLead)/writingStep
   const cue=chosenLine>=0?chosenLine:clamp(Math.floor(writingPosition),0,scriptCues.length-1)
   const paused=done||freezeAt!==null,stage=done?'Ready to shoot':timer<1?'First draft':timer<2.3?'No reason to stay':cue===0?'Rewriting the hook':'Writing scene '+(cue+1)
   const next=[stage,cue,paused,variant,done].join('-')
   if(penState!==next){
     penState=next
     if(storyboard.length)storyboard.forEach((panel,i)=>panel.classList.toggle('current',i===cue))
     else art.parentElement.style.setProperty('--beat-image','url("'+files[scriptCues[cue].storyFrame]+'")')
     draft.classList.toggle('revised',timer>=1);draft.classList.toggle('complete',done)
     q('.draftStatus').textContent=stage
     pauseDraft.innerHTML=paused?play:pauseGlyph
     pauseDraft.setAttribute('aria-label',paused?'Play writing':'Pause writing')
     q('.cueCount').textContent=(cue+1)+' / '+scriptCues.length
     q('.previewTime').textContent=scriptCues[cue].time
     qa('.cueTicks i').forEach((el,i)=>el.classList.toggle('ink',i<=cue))
     cueButtons.forEach((el,i)=>{
       el.classList.toggle('typing',!done&&i===cue)
       el.setAttribute('aria-pressed',i===cue)
     })
     if(currentRoom===2&&!paused)crew[2][cue%2].bounce=now
   }
   noteText.forEach((el,i)=>{
     const line=scriptCues[i].line
     const count=Math.round(line.length*clamp((writingPosition-i)/.82))
     const txt=line.slice(0,count)
     if(el.textContent!==txt)el.textContent=txt
   })
   const still=variant&&cue===0?'alt':scriptCues[cue].frame
   if(art.dataset.frame!==still){art.dataset.frame=still;art.src=files[still]}
   q('.scriptProgress i').style.transform='scaleX('+(chosenLine>=0?(cue+1)/scriptCues.length:timer/writingDuration)+')'
   crew[2].forEach((a,l)=>pose(a,l?1:2,t,Math.sin(t*3+l*2)*(l?3:6)))
 }

 function stopGuide(){
   if(!guiding)return
   guiding=false
   subtitle.textContent=currentRoom===1&&customRefs?selectionLabel():tourLines()[currentRoom]||promiseLine
   if(utterance)window.speechSynthesis?.cancel()
   guideBtn.setAttribute('aria-pressed','false');guideBtn.innerHTML=play+'play tour'
   root.classList.remove('guiding')
 }
 function say(text){
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return
  try{
   const syn=window.speechSynthesis
   if(utterance)syn.cancel()
   const local=syn.getVoices().filter(v=>v.localService&&v.lang.startsWith('en'))
   const voice=local.find(v=>/Samantha|Ava|Karen|Daniel|Google US English|Microsoft Aria/.test(v.name))||local.find(v=>v.default)
   
   utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US'
   if(voice)utterance.voice=voice
   utterance.rate=1.04;utterance.volume=.89;syn.speak(utterance)
  }catch{}
 }
 function runGuide(){
   const elapsed=now-guideStart
   const marks=[0,5.4,10.2,16.4,20.1,25,30.8,35.1,40],n=marks.findLastIndex(v=>v<=elapsed)
   if(n===chapter)return
   chapter=n
   if(n===8){stopGuide();goRoom(5);return}
   const idx=[0,1,1,1,2,2,3,4][n]
   if(![2,3,5].includes(n))goRoom(idx)
   const line=({2:'Each clip leaves out one detail until the very last shot.',3:'2mv uses that pattern to plan a surprise ending for your product.',5:'2mv times each line to a shot. The whole sequence is ready to film.'})[n]||tourLines()[idx]
   subtitle.textContent=line;say(line)
 }

 listen(guideBtn,'click',()=>{
   if(guiding)return stopGuide()
   guideBtn.setAttribute('aria-pressed','true');guideBtn.innerHTML='<span>Ⅱ</span> stop tour'
   guiding=true;guideStart=now;chapter=-1;wallStart=now;root.classList.add('guiding')
   runGuide()
 })
 listen(document,'visibilitychange',()=>{if(document.hidden)stopGuide()})
 for(let input of ['wheel','touchmove'])listen(window,input,stopGuide,{passive:true})
 listen(window,'keydown',e=>{if(['Escape','PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key))stopGuide()})
 listen(root,'click',e=>{if(e.target.closest('a,[data-room],[data-prev],[data-next],[data-play],[data-start]'))stopGuide()},{capture:true})

 let silence=-1,epoch=0,pitchStart=0
 function setLight(day){
   document.documentElement.dataset.theme=day?'light':'dark'
   if(session)$('iframe',session).contentWindow.postMessage({kind:'2mv-theme',day},'*')
   document.querySelector('meta[name=theme-color]').content=day?'#ffffff':'#232527'
   q('#team').dataset.stage=day?'light':'dark';qa('.nav .theme,#team .theme').forEach(button=>button.setAttribute('aria-label',day?'Switch to dark mode':'Switch to light mode'))
   $$('[data-art]').forEach(im=>{
     const next=surfaceSrc(im.dataset.art,day,document.documentElement.dataset.roomStyle)
     if(im.getAttribute('src')!==next)im.src=next
   })
 }
 setLight(isDay())
 function speakAt(a){
   silence=now+3.42;a.el.closest(".assembly").classList.add("answering")
   const dialog=['i’ll shoot it.','on it.','checking the brief.','i’ll sort the shots.','i’ll review the cut.','i found a reference.','i’ll write the hook.','i’ll set up the zoom.']
   const row=a.el.closest('.assembly'),seats=$$('.member',row).map(e=>e.actor)
   const j=seats.indexOf(a),partner=seats[j===1?0:1]
   talk(a,dialog[j],0,1.58)
   talk(partner,j===1?'get the camera.':'let’s roll.',1.56,1.56)
 }
 const meetings=new WeakMap()
 function loadCut(n,run=true){
   const audible=!rush.muted
   switchCut(n)
   rush.src=srcMovie;rush.muted=!audible;rush.poster=n?files.alt:files.first
   $('.moment img',root).src=rush.poster
   $('.moment span span',root).textContent=hookTexts[n]
   q('.editHead b').textContent=title+'.'
   q('.flipHook span').textContent=n?'restore first hook':'test a new hook'
   q('.saveCut').href=srcMovie
   q('.saveCut').download='2mv-Vacation-'+(n?'B':'A')+'.mp4'
   feedback()
   if(run){stopped=false;rush.play().catch(updatePlay)}
   sync();dirty=true
 }
 listen(q('.flipHook'),'click',()=>loadCut(1-variant))
 function newBrief(form){
   const field=$('input',form)
   field.setCustomValidity('')
   let link=field.value.trim()
   if(!link)return
   try{
    const url=new URL(/^[a-z]+:/i.test(link)?link:'https://'+link)
    if(!['https:','http:'].includes(url.protocol)||!url.hostname.includes('.')||url.username||url.password)throw Error()
    openCanvas(false,{kind:'2mv-product',link:url.href,label:'product link'})
   }catch{field.setCustomValidity('Enter a product link, like example.com/product.');field.reportValidity()}
 }
 function bindForm(form){
   listen(form,'submit',e=>{e.preventDefault();newBrief(form)})
   listen($('input',form),'input',e=>e.target.setCustomValidity(''))
 }
 function startHere(studio=false){
   openView(studio?'newProject studioSheet':'newProject',closeIcon+image('a00')+'<h3>what should 2mv promote?</h3><p>Give 2mv a product link to get started. Some formats also need a photo or clip.</p>'+entryForm()+'<button class="hire" data-import>start with a photo or clip '+arrow+'</button><small>Interactive demo · links stay on this device.</small>')
   bindForm($('.newLink',box));$('[data-import]',box).onclick=()=>openCanvas(false)
   $('input',box).focus()
 }
 qa('[data-cycle]').forEach(b=>listen(b,'click',()=>{
   if(b.getAttribute('aria-pressed')==='true')return
   const yearly=b.dataset.cycle==='1'
   qa('[data-cycle]').forEach(el=>el.setAttribute('aria-pressed',el===b))
   q('.period').classList.toggle('annual',yearly)
   qa('[data-fee]').forEach(el=>{
     const fee=el.dataset.fee
     if(!fee.startsWith('$'))return
     const amount=Number(fee.slice(1))*(100-facts.annualDiscount)/100
     const price=sitePlans?Math.round(amount):amount
     el.textContent=yearly?'$'+price.toFixed(sitePlans?0:2):fee
     el.nextElementSibling.textContent=yearly?'per month\nbilled yearly':'per month'
     if(!reduce.matches)el.animate([{opacity:.45},{opacity:1}],{duration:180,easing:'ease-out'})
   })
 }))
 const praiseButton=q('.pausePraise'),reviewWindow=q('.reviewWindow'),reviewColumns=q('.reviewColumns')
 function pauseReviews(value){
   // A phone uses one continuous list. Hand its current position to native
   // scrolling when paused, and back to the animation when playback resumes.
   const single=getComputedStyle(reviewColumns).flexDirection==='column'
   const offset=single?reviewWindow.getBoundingClientRect().top-reviewColumns.getBoundingClientRect().top:0
   // If the loop has wrapped, keep just the portion of the next copy already visible.
   const tail=single&&value&&!reduce.matches?offset+reviewWindow.clientHeight-reviewColumns.offsetHeight/2:0
   if(tail>0)reviewWindow.style.setProperty('--reviewTail',Math.ceil(tail)+'px')
   else reviewWindow.style.removeProperty('--reviewTail')
   reviewWindow.toggleAttribute('data-paused',value)
   reviewWindow.tabIndex=value&&(single||reduce.matches)?0:-1
   reviewWindow.scrollTop=value?offset:0
   if(single&&!value&&offset>0){
     const slide=reviewColumns.getAnimations()[0]
     if(slide)slide.currentTime=slide.effect.getTiming().duration*offset/(reviewColumns.offsetHeight/2)
   }
   praiseButton.innerHTML=value?play:pauseGlyph
   praiseButton.setAttribute('aria-label',value?'Play reviews':'Pause reviews')
 }
 pauseReviews(reduce.matches)
 listen(reduce,'change',()=>{if(reduce.matches)pauseReviews(true)})
 listen(praiseButton,'click',()=>pauseReviews(!reviewWindow.hasAttribute('data-paused')))
 listen(q('.faqStack'),'toggle',e=>{
   if(e.target.open)qa('.faqStack details').forEach(row=>{if(row!==e.target)row.open=false})
 },{capture:true})

 function round(table,t,chat){
   if(!table)return
   let m=meetings.get(table)
   if(!m){m={seats:$$('.member',table).map(b=>b.actor),item:$('.subject',table)};meetings.set(table,m)}
   const local=reduce.matches?0:Math.max(0,t-epoch)
   const k=table===stage?Math.floor(local/2.61)%5:Math.floor(Math.max(0,t-pitchStart)/2.22)%5
   const who=[1,2,0,1,4][k]
   const row=m.seats,voice=row[who]
   const liveTalk=chat&&now>=silence&&(!reduce.matches||k===0)
   if(liveTalk&&(m.k!==k||m.s!==silence||m.rm!==currentRoom)){
     row.forEach(a=>{a.talk=-1;a.el.classList.remove('talking')})
     m.k=k;m.s=silence;m.rm=currentRoom
     const phrases=banter
     if(voice.room<0 || currentRoom===0 && seen.has(tour))talk(voice,phrases[k],.08,reduce.matches?1000000:2.24)
   }
   row.forEach((a,j)=>{
     let dir=a.init
     if(j<3&&j!==who&&k!==0)dir=who===4||who===2?2:who===0||who===3?1:0
     if(j===5)dir=3;if(j===0&&who!==0)dir=2;if(j===4&&who!==4)dir=1
     pose(a,dir,t,j===0?6:j===2?-6:j===who?3:0)
   })

   if(now>=silence)table.classList.remove('answering')
   
 }
 function menu(open){
   q('.burger').setAttribute('aria-expanded',open)
   q('.nav').classList.toggle('open',open)
 }
 listen(root,'click',e=>{
   const b=e.target.closest('button,a')
   if(!b)return
   if(b.matches('.burger'))return menu(b.getAttribute('aria-expanded')!=='true')
   menu(false)
   if(b.matches('[data-start]')){e.preventDefault();return b.closest('.board')?openCanvas(true):startHere(!!b.closest('#tour'))}
   if(b.matches('[data-guide]'))return guideBtn.click()
   if(b.matches('[data-play]'))return movie(0)
   if(b.matches('.theme')){
     setLight(!isDay())
     const url=new URL(location.href)
     url.searchParams.set('theme',document.documentElement.dataset.theme)
     try{history.replaceState(history.state,'',url)}catch{}
     return
   }
   if(b.matches('[data-room]')){e.preventDefault();return goRoom(+b.dataset.room)}
   if(b.matches('[data-prev]'))return goRoom(currentRoom-1)
   if(b.matches('[data-next]'))return goRoom(currentRoom+1)
   if(b.matches('.knock,[data-knock]'))return knock(b.closest('.room')||roomsEls[currentRoom],e)
   if(b.matches('[data-who]'))hello(b.actor)
 })
 listen(document,'keydown',e=>{if(e.key==='Escape'){menu(false);stopGuide()}})
 listen(window,'pointermove',e=>{
   rawX=clamp(e.clientX/innerWidth);rawY=clamp(e.clientY/innerHeight)
   over=e.target.closest?.('.puppet')?.actor
   if(drag){speed=clamp((e.clientX-originX)*.009,-.23,.23);yaw+=speed;originX=e.clientX}
 },{passive:true})
 function pose(a,dir,t,lean=0){
   const hover=a===over
   let jump=now-a.bounce,talking=now<a.talk
   if(!talking)a.el.classList.remove('talking')
   turn(a,(!a.isHero||a.id!==1)&&(hover||talking||jump>=0&&jump<.97)?0:dir)
   if(reduce.matches){a.body.style.transform='';return}
   const range=a.el.offsetWidth,beat=jump>=0&&jump<.75?Math.sin(jump*9)*Math.exp(-jump*3.3):0
   const swing=Math.sin(t*1.85+a.j*2.1)
   const shift=a.isHero?(x-.5)*range*.036:0
   a.bob=lerp(a.bob,(hover?-.078:0)+.013*swing-.16*beat,.36)
   a.r=lerp(a.r,lean+swing*1.8+(hover?-7:0)+beat*8,.24)
   a.body.style.transform='translate3d('+shift.toFixed(2)+'px,'+(a.bob*range).toFixed(2)+'px,0) rotate('+a.r.toFixed(2)+'deg)'
 }
 const stage=q('.leader'),copy=q('.hero .copy'),finder=q('.finder'),rush=q('.rush'),meter=q('.running'),prem=q('#premiere')
 const duck=q('.traveler'),duckImg=q('.traveler img'),landing=q('.landingTeam'),anchors=qa('.pos'),pin=q('.tourpin'),rTable=q('.insideRoom')
 const filmTakes=import.meta.env.DEV && initialFinish==='canyon' ? createTakes(duck) : null
 const brief=q('#brief'),briefWrap=q('.briefWrap')
 const portraitStudio=matchMedia('(max-width:620px) and (min-aspect-ratio:1/3) and (max-aspect-ratio:4/5)')
 const tableScale=()=>portraitStudio.matches?1.2:1
 const places=[[.5,.627,.118,3],[.262,.84,.098,12],[.644,.846,.121,-4],[.5,.79,.197,0],[.315,.838,.096,10]]
 let dirty=true,oldTop=-1,origins=[],teamTop=0,arrivalStart=0,duckFrame='',tourTop=0,tourEnd=0
 let duckMark=q('.duckSpot'),violet=q('.purpleSpot'),lensAngle=3,takeNumber=6
 const openingChoice=qa('[data-brief]')
 openingChoice.forEach(btn=>listen(btn,'click',()=>{
   const key=btn.dataset.brief
   if(key===brief.dataset.story)return
   brief.dataset.story=key
   openingChoice.forEach(b=>b.setAttribute('aria-pressed',b===btn))
   lensAngle=3;takeNumber=6
   briefWrap.innerHTML=briefScene(key)
   duckMark=q('.duckSpot');violet=q('.purpleSpot')
   const url=new URL(location.href)
   url.searchParams.set('brief',key);url.hash='brief'
   try{history.replaceState(history.state,'',url)}catch{}
   if(Math.abs(brief.getBoundingClientRect().top)>1)brief.scrollIntoView({behavior:'instant'})
   dirty=true
   if(!reduce.matches)briefWrap.firstElementChild.animate([{opacity:.35},{opacity:1}],{duration:235,easing:'ease-out'})
 }))
 listen(briefWrap,'click',event=>{
   if(!event.target.closest('.snapPhoto'))return
   q('.lastShot img').src=files['bare'+lensAngle]
   q('.takeNumber').textContent=String(++takeNumber).padStart(2,'0')
   lensAngle=(lensAngle+7)%32
   if(!reduce.matches)q('.cameraGrid').animate([{opacity:.2},{opacity:1}],{duration:245})
   dirty=true
 })
 const teamRoot=q('#team'),teamStage=q('.teamStage'),filmMark=q('.crewFilm i')
 const portraits=qa('.crewChoice').map((button,i)=>{
   const member=crew[0].find(a=>a.id===+button.dataset.agent)
   return {button,member,ring:$('circle',button),slot:$('.crewSlot',button),sprite:$('.crewSprite',button),front:$('.frontView',button),side:$('.seatView',button)}
 })
 const teamCopy=q('#crewDetail'),teamBrain=portraits.find(a=>a.member.id===0)
 const crewPlay=q('.crewPlay'),crewCount=q('.crewCount b'),crewLink=q('.crewNext span')
 const castOptions=qa('.castSwitch button')
 const castDock=q('.castDock'),castSource=q('.crewSource'),castFilm=q('.crewFilm'),castPath=q('.crewPath')
 function setCastView(key){
   // Keep the real movie mark in the document for the flight into the studio.
   const parent=key==='line'?castPath:castDock
   parent.prepend(castSource)
   parent.append(castFilm)
   teamRoot.dataset.cast=key
   castOptions.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)))
   dirty=true
 }
 setCastView(teamRoot.dataset.cast)
 for(const button of castOptions)listen(button,'click',()=>{
   const key=button.dataset.view
   if(key===teamRoot.dataset.cast)return
   const bounds=portraits.map(a=>a.slot.getBoundingClientRect())
   setCastView(key)
   if(!reduce.matches){
     const targets=portraits.map(a=>a.slot.getBoundingClientRect())
     portraits.forEach(({slot},i)=>{
       const a=bounds[i],b=targets[i]
       const x=a.x-b.x+(a.width-b.width)/2,y=a.y-b.y+(a.height-b.height)/2
       slot.getAnimations().forEach(m=>m.cancel())
       slot.animate([{transform:'translate('+x+'px,'+y+'px) scale('+a.width/b.width+')'},{transform:'none'}],{duration:570,easing:'cubic-bezier(.22,.72,.22,1)'})
     })
   }
   readAgents.clear()
   pickAgent(picked)
   if(finishedIntro){finishedIntro=false;runningIntro=!reduce.matches;introControls()}
   const url=new URL(location.href)
   url.searchParams.set('cast',key)
   url.searchParams.set('theme',document.documentElement.dataset.theme)
   try{history.replaceState(history.state,'',url)}catch{}
 })
 const introSeconds=3.2,readAgents=new Set()
 let picked=0,readTime=0,crewTick=0,runningIntro=!reduce.matches,finishedIntro=false,joining=null
 let tourFromProof=false
 function introControls(){
   const label=finishedIntro?'Replay introductions':runningIntro?'Pause introductions':'Play introductions'
   crewPlay.setAttribute('aria-label',label)
   crewPlay.title=label
   crewPlay.innerHTML=finishedIntro?replayIcon:runningIntro?pauseGlyph:play
   crewLink.textContent=finishedIntro||reduce.matches?'See 2mv at work':'Skip intro'
 }
 function pickAgent(i){
   readTime=crewTick=0
   portraits[i].ring.style.strokeDashoffset=1
   if(i===picked)return
   picked=i
   portraits.forEach(({button},j)=>{
     button.setAttribute('aria-pressed',String(j===i))
     button.classList.toggle('passed',j<i)
   })
   crewCount.textContent=String(i+1).padStart(2,'0')
   $('strong',teamCopy).textContent=studioTeam[i][1]
   $('span',teamCopy).textContent=studioTeam[i][3]
   teamRoot.style.setProperty('--accent',studioTeam[i][2])
   if(!reduce.matches){
     teamCopy.getAnimations().forEach(a=>a.cancel())
     teamCopy.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],
       {duration:420,easing:'cubic-bezier(.22,.7,.25,1)'})
   }
 }
 function startIntro(playNow=!reduce.matches){
   readAgents.clear()
   runningIntro=playNow;finishedIntro=false
   pickAgent(0);introControls()
 }
 function endIntro(){
   runningIntro=false;finishedIntro=true
   introControls()
 }
 function chooseAgent(i){
   if(finishedIntro)startIntro(false)
   pickAgent(i)
 }
 listen(crewPlay,'click',()=>{
   if(finishedIntro)return startIntro(true)
   runningIntro=!runningIntro;crewTick=0
   introControls()
 })
 listen(reduce,'change',()=>{
   cancelJoin()
   if(reduce.matches)runningIntro=false
   introControls()
 })
 introControls()
 // Only count reading time while the full lineup is in view. The main loop
 // also suspends this clock behind a video, the canvas or a background tab.
 function playLineup(scroll,p,entry){
   if(entry<.4&&(finishedIntro||picked||readTime||readAgents.size)){
     tourFromProof=false
     startIntro()
   }
   if(p===1&&!finishedIntro)endIntro()
   if(!runningIntro||joining||entry<.87||p>0||scroll<arrivalStart-innerHeight*.13){
     crewTick=0
     return
   }
   if(crewTick)readTime+=Math.min(.1,now-crewTick)
   crewTick=now
   portraits[picked].ring.style.strokeDashoffset=1-clamp(readTime/introSeconds)
   if(readTime<introSeconds)return
   readAgents.add(picked)
   if(readAgents.size===portraits.length){
     if(castOptions.length&&!tourFromProof)endIntro()
     else joinStudio()
     return
   }
   // A click can preview a later role. Still give every agent a full turn.
   let next=(picked+1)%portraits.length
   while(readAgents.has(next))next=(next+1)%portraits.length
   pickAgent(next)
 }
 portraits.forEach(({button,member},i)=>{
   listen(button,'click',()=>chooseAgent(i))
   listen(button,'keydown',e=>{
     const delta=({ArrowLeft:-1,ArrowRight:1,ArrowDown:4,ArrowUp:-4})[e.key]
     if(!delta)return
     e.preventDefault()
     const j=(i+delta+8)%8
     chooseAgent(j);portraits[j].button.focus({preventScroll:true})
   })
   member.el.tabIndex=0
   member.el.removeAttribute('aria-hidden')
   member.el.setAttribute('aria-label','Hear the '+studioTeam[i][1].replace(/^the /i,'')+'’s idea')
   listen(member.el,'click',e=>{
     e.stopPropagation()
     if(assembled)voiceLine(i)
   })
 })
 const pitches=[3,1,4,5,2,6,7,0]
 let lineIndex=-1
 function voiceLine(i){
   silence=now+2.65
   speaking=speaking.filter(s=>s.a.room!==0)
   crew[0].forEach(a=>{a.talk=-1;a.el.classList.remove('talking')})
   const speaker=portraits[i].member
   // All seats share the clear band above the back row, including in a narrow crop.
   const tableBox=rTable.getBoundingClientRect(),seatBox=speaker.el.getBoundingClientRect()
   speaker.bubble.style.bottom=(seatBox.bottom-tableBox.top-tableBox.height*.285)+'px'
   talk(speaker,studioTeam[i][4],.08,2.31)
 }
 function tableTalk(t){
   if(assembled&&currentRoom===0&&now>=silence&&!reduce.matches&&seen.has(tour)){
     lineIndex=(lineIndex+1)%pitches.length
     voiceLine(pitches[lineIndex])
   }
   for(const a of crew[0])pose(a,a.init,t)
 }
 const between=(t,from,to)=>ease(clamp((t-from)/(to-from)))
 let previousArrival=-1,previousEntry=-1
 function seatCast(scroll,progress,entry){
   const p=reduce.matches?+(progress>=.5):progress
   playLineup(scroll,p,entry)
   const pinned=scroll>arrivalStart&&p<1
   if(pinned||teamStage.style.transform)teamStage.style.transform=pinned?'translate3d(0,'+(scroll-arrivalStart)+'px,0)':''
   if(!dirty&&entry===previousEntry&&p===previousArrival)return
   previousArrival=p;previousEntry=entry
   const moving=p>0&&p<1
   teamStage.inert=p>.45
   rTable.inert=p<.965
   teamRoot.classList.toggle('arriving',moving||!!joining)
   teamStage.style.visibility=p===1?'hidden':''
   teamStage.style.pointerEvents=p>.1?'none':''
   pin.style.transform=moving?'translate3d(0,'+(-(tourTop-scroll)+innerHeight*.105*(1-between(p,.19,.91)))+'px,0)':''
   teamRoot.style.setProperty('--veil',1-between(p,.18,.78))
   teamRoot.style.setProperty('--lettering',1-between(p,.055,.31))
   filmMark.style.opacity=between(entry,.76,.95)*(1-between(p,.055,.23))
   rTable.style.setProperty('--seated',between(p,.865,.925))
   if(!moving){
     for(const a of portraits){
       a.sprite.style.transform=''
       a.sprite.style.opacity=''
       a.sprite.style.clipPath=''
       a.front.style.opacity=''
       if(a.side)a.side.style.opacity=''
     }
     return
   }
   // Source boxes stay in the flow. Match their centres and scale to real seats,
   // including the horizontal crop of the small-screen meeting room.
   const bounds=portraits.map(a=>[a.slot.getBoundingClientRect(),a.member.el.getBoundingClientRect()])
   portraits.forEach(({sprite,front,side},i)=>{
     const [start,end]=bounds[i],delay=[.05,0,.13,.01,0,.14,.03,.08][i]
     const k=between(p,.07+delay,.78+delay*.7),arc=Math.sin(Math.PI*k)
     const dx=(end.left-start.left+(end.width-start.width)*.5)*k
     const dy=(end.top-start.top+(end.height-start.height)*.5)*k-arc*innerHeight*[.062,.07,.015,.085,.074,.008,.061,.05][i]
     const scale=lerp(1,end.width/start.width,k)
     sprite.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+arc*(3.5-i)*1.6+'deg) scale('+scale+')'
     sprite.style.opacity=1-between(p,.912,.948)
     // Bring the table edge in front of the back row as their feet reach it.
     if([1,3,4,6].includes(i)){
       const trim=([1,6].includes(i)?19:13)*between(p,.62,.91)
       sprite.style.clipPath='inset(0 0 '+trim+'% 0)'
     }
     if(side){
       // Turn at peak velocity. Keep one view opaque through the overlap
       // so the room cannot show through a character mid-turn.
       side.style.opacity=between(k,.495,.55)
       front.style.opacity=1-between(k,.55,.605)
     }
   })
 }
 // Auto-play and Skip both use the same interruptible journey into the room.
 function cancelJoin(){
   if(!joining)return
   joining=null;tourFromProof=false
   if(readAgents.size===portraits.length)endIntro()
   dirty=true
 }
 for(const evt of ['wheel','touchmove','keydown','pointerdown'])listen(window,evt,cancelJoin,{passive:true})
 function joinStudio(){
   teamRoot.classList.add('arriving')
   joining={y:scrollY,elapsed:0,last:performance.now()}
 }
 function advanceJoin(ts){
   const j=joining
   j.elapsed+=Math.max(0,Math.min(60,ts-j.last));j.last=ts
   const k=reduce.matches?1:clamp(j.elapsed/1680)
   scrollTo({top:lerp(j.y,tourTop,ease(k)),behavior:'instant'})
   if(k<1)return
   joining=null
   if(!finishedIntro)endIntro()
   if(tourFromProof){endFollow(true);tourFromProof=false}
   const address=new URL(location.href)
   address.searchParams.delete('follow');address.hash='tour'
   if(location.href!==address.href)try{history.pushState(null,'',address)}catch{}
   const heading=q('.roomhead h2')
   heading.tabIndex=-1
   heading.focus({preventScroll:true})
 }
 listen(q('.crewNext'),'click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   joinStudio()
 })

 function measure(){
   alignProofAnchor()
   tourTop=tour.offsetTop;tourEnd=tourTop+tour.offsetHeight-pin.offsetHeight
   // Keep keyboard focus on controls from advancing the scrubbable room.
   const area=pin.getBoundingClientRect()
   // Calculate focus margins from the resting grid, even on a deep link
   // measured while the incoming rows are still below the glass.
   const drift=roll.getBoundingClientRect().bottom-roll.parentElement.getBoundingClientRect().bottom
   qa('.tourpin button').forEach(el=>{
     const r=el.getBoundingClientRect(),offset=2*(r.top-area.top-(roll.contains(el)?drift:0))+r.height-area.height
     el.style.scrollMarginTop=Math.max(0,offset)+'px'
     el.style.scrollMarginBottom=Math.max(0,-offset)+'px'
   })
   origins=anchors.map(a=>[a.offsetLeft,a.offsetTop,a.offsetWidth])
   // Centering a focused control must not scrub the cast into the next scene.
   const stageBounds=teamStage.getBoundingClientRect()
   qa('#team button,#team a').forEach(el=>{
     const r=el.getBoundingClientRect(),y=2*(r.top-stageBounds.top)+r.height-stageBounds.height
     el.style.scrollMarginTop=Math.max(0,y)+'px'
     el.style.scrollMarginBottom=Math.max(0,-y)+'px'
   })
   teamTop=teamRoot.offsetTop
   arrivalStart=Math.max(teamTop,tourTop-pin.offsetHeight)
 }
 const put=(el,x,y,w,size,anchor=.5)=>el.style.transform='translate3d('+(x-w*.5).toFixed(2)+'px,'+(y-w*anchor).toFixed(2)+'px,0) scale('+(w/size).toFixed(5)+')'
 function transport(t){
   if(dirty)measure()
   const scroll=Math.max(0,scrollY),h=pin.offsetHeight,small=innerWidth<=760
   // Scroll anchors can land on a fractional CSS pixel. Keep both resting states interactive.
   const entry=clamp((scroll-brief.offsetTop)/Math.max(1,teamTop-brief.offsetTop-1))
   // Allow a small scroll overshoot without immediately dissolving the lineup.
   const rest=arrivalStart+Math.min(60,h*.075)
   const p=clamp((scroll-rest)/Math.max(1,tourTop-rest-1))
   const inHero=scroll<hero.offsetHeight*.76,leave=reduce.matches?Number(!inHero):between(scroll/hero.offsetHeight,.61,.76)
   const exit=clamp((scroll-tourEnd)/h)
   seatCast(scroll,p,entry)
   q('.railfoot').style.opacity=between(p,.63,.94)*(1-between(exit,0,.215))
   q('.railfoot').inert=exit>.28||p<.66
   const link=q('.tableLink')
   link.inert=p<.965||exit>.08
   link.style.opacity=between(p,.92,.995)*(1-between(exit,0,.12))
   q('.roomhead').style.opacity=q('.subtitle').style.opacity=between(p,.66,.93)*(1-between(exit,0,.19))
   briefWrap.style.opacity=1-between(entry,.09,.57)
   briefWrap.inert=entry>.6
   copy.inert=landing.inert=!inHero
   const seated=p>=.973
   if(seated!==assembled){
     assembled=seated;lineIndex=-1;silence=now+.14
     if(!assembled){
       speaking=speaking.filter(s=>s.a.room!==0)
       crew[0].forEach(a=>{a.talk=-1;a.el.classList.remove('talking')})
     }
   }
   const give=reduce.matches?Math.round(entry):between(entry,.1,.83)
   const handover=between(give,.83,1)
   landing.style.opacity=1-handover
   teamBrain.slot.style.opacity=violet?handover:1
   if(!handover)team.forEach((a,i)=>{
     const [x0,y0,w0]=origins[i]
     if(i===1&&scroll<brief.offsetTop&&brief.dataset.story==='chat')return
     if(inHero){
       a.el.style.opacity=1-leave
       put(a.el,x0,y0,w0,300)
       pose(a,a.init,t,guests[i][3])
       return
     }
     a.el.style.opacity=i===2&&violet?1:0
     if(i!==2||!violet)return
     const v=violet.getBoundingClientRect(),seat=teamBrain.slot.getBoundingClientRect()
     const mx=lerp(v.left+v.width/2,seat.left+seat.width/2,give)
     const my=lerp(v.top+v.width/2,seat.top+seat.width/2,give)
     put(a.el,mx,scroll+my,lerp(v.width,seat.width,give),300)
     const receiving=scroll<brief.offsetTop-10&&scroll>brief.offsetTop-innerHeight*.57&&!reduce.matches
     pose(a,receiving?2:a.init,t,(receiving?-11:guests[i][3])*(1-give))
   })
   // On the Film turntable the travelling thing changes its look on the beat; then hand it to the portrait cut, in either scroll direction.
   filmTakes?.(now,reduce.matches || p<1 || exit>0 ? 1 : Math.abs(travelStep-3))
   const frame=clipCut && travelStep>3 && p===1 && clipCut.getBoundingClientRect()
   const jump=frame?.width ? travelStep-3 : 0
   const reveal=between(jump,.88,1)
   if(jump)clipCut.style.opacity=reveal
   duck.hidden=exit>=.93 || jump===1
   if(duck.hidden)return
   if(scroll>=brief.offsetTop&&brief.style.getPropertyValue('--pass-duck'))brief.style.removeProperty('--pass-duck')
   const r=rail.getBoundingClientRect(),n=Math.floor(travelStep),a=places[n],b=places[(n+1)%places.length],f=travelStep-n
   const mid=Math.sin(Math.PI*f),point=a.map((v,i)=>lerp(v,b[i],f))
   if(n===0)point[2]*=lerp(tableScale(),1,f)
   // Fit the travelling thing between the researcher and the wide screen, including phone landscape.
   if(vistaPreview && !portraitStudio.matches){
     const research=clamp(1-Math.abs(travelStep-1))
     point[0]-=.117*research
     point[2]-=.033*research
     // It stands between the script sheet and the fact checker.
     if(r.width>=620){
       const script=clamp(1-Math.abs(travelStep-2))
       point[0]+=.19*script
       point[2]-=.039*script
     }
   }else if(small)point[0]+=.008*clamp(1-Math.abs(travelStep-1))
   let X=r.left+point[0]*r.width,Y=r.top+point[1]*r.height-mid*r.height*.3,W=point[2]*r.width,rot=point[3]
   const age=reduce.matches?4:Math.max(0,t-entered)
   let key='',opacity=1,shadow=1
   if(scroll<brief.offsetTop&&brief.dataset.story==='chat'){
     ;[X,Y,W,rot,shadow]=passThroughProof(scroll,small)
   }else if(inHero){
     const hand=$('.body',team[1].el).getBoundingClientRect()
     X=hand.left+hand.width*.873;Y=hand.top+hand.height*.55
     W=origins[1][2]*.36;rot=3;opacity=1-leave
   }else if(p<1){
     const target=filmMark.getBoundingClientRect()
     const fx=target.left+target.width/2,fy=target.top+target.height*.72
     if(!p){
       const k=reduce.matches?Math.round(entry):between(entry,.06,.92),arc=Math.sin(Math.PI*k)
       const spot=duckMark.getBoundingClientRect()
       X=lerp(spot.left+spot.width/2,fx,reduce.matches?k:between(entry,.04,.62))
       Y=lerp(spot.top+spot.height*.86,fy,k)-arc*h*.042
       W=lerp(spot.width,target.width*1.18,k)
       shadow=1-arc;rot=lerp(lensAngle,0,k)+arc*6
       opacity=1-between(entry,.76,.95)
       if(brief.dataset.story==='feed'){
         const post=q('.phoneFeed')
         if(!post.classList.contains('gone'))opacity=0
         post.classList.toggle('passing',entry>.058)
       }
     }else{
       const k=reduce.matches?Math.round(p):between(p,.095,.91),arc=Math.sin(Math.PI*k)
       X=lerp(fx,X,between(k,.24,.97))
       Y=lerp(fy,Y,k)-arc*h*.255
       W=lerp(target.width*1.18,W,k)
       shadow=k;rot=lerp(0,3,k)-arc*6
       opacity=between(p,.055,.23)
     }
   }else if(jump){
     // Follow the moving frame, including the change in rail height on phones.
     const k=clamp(jump/.91)
     const startSize=a[2]*r.width,startY=r.top+a[1]*r.height
     X=lerp(r.left+a[0]*r.width,frame.left+frame.width/2,between(k,.12,.9))
     W=lerp(startSize,frame.height*.7,ease(k))
     // Its centre is 34% of its box above the ground anchor.
     Y=lerp(startY-startSize*.34,frame.top+frame.height*.52,k)+W*.34
       -4*k*(1-k)*r.height*.21
     shadow=1-between(jump,0,.24)
     opacity=1-reveal
   }else if(exit>0){
     opacity=shadow=1-ease(clamp(exit/.26))
   }else{
     if(n===0)rot+=Math.sin(t*1.7)*1.7
     if(n===1)rot+=Math.sin(t*1.4)*1.2
     if(n===3&&f===0&&age<1.66)key='drop'+Math.round(clamp((age-.98)/.54)*9)
     shadow=1-mid
   }
   if(!key)key=(travelStep>=3?'cool':'bare')+((Math.round(rot)+32)%32)
   if(key!==duckFrame){duckImg.src=files[key];duckFrame=key}
   put(duck,X,scroll+Y,W,240,.86)
   duck.style.opacity=opacity;duck.style.setProperty('--ground',shadow)
 }

 // All proof designs supply two landing marks, not another copy of the duck.
 // The sender and the product are the same two elements that open the page.
 // A direct #proof link and the browser’s native anchor scroll must agree
 // with the scroll position at which the duck rests between the two hosts.
 const proofInset=height=>isolated?0:Math.min(innerHeight*.16,Math.max(0,(innerHeight-height)*.46))
 function alignProofAnchor(){
   const margin=proofInset(proofRoot.getBoundingClientRect().height)+'px'
   if(proofRoot.style.scrollMarginTop!==margin)proofRoot.style.scrollMarginTop=margin
 }
 const proofPeak=()=>{
   const b=proofRoot.getBoundingClientRect()
   return b.top+scrollY-proofInset(b.height)
 }
 function passThroughProof(scroll,small){
   const to=q('.handoffSender').getBoundingClientRect()
   const peak=proofPeak(),h=innerHeight,w=innerWidth
   const approach=clamp(scroll/Math.max(1,peak)),u=clamp((scroll-peak)/Math.max(1,brief.offsetTop-peak))
   const step=(a,b,v)=>reduce.matches?+(v>(a+b)/2):ease(clamp((v-a)/(b-a)))
   const [x0,y0,w0]=origins[1]
   const land=step(.18,.89,approach)
   const size=lerp(w0,to.width,step(.16,.69,approach))
   const lane=small?.084*w:.088*w
   const across=step(.53,.93,approach)
   const target=to.left+.5*to.width
   let cx=lerp(lerp(x0,lane,step(.15,.47,approach)),target,across)
   const inPlace=to.top+to.height*.5
   let cy=lerp(y0-scroll,inPlace,land)
   if(!reduce.matches){
     // Follow the edge of the typography, then move across the open baseline.
     const mid=step(.19,.47,approach)*(1-step(.62,.96,approach))
     cy=lerp(cy,Math.min(inPlace,h*.78),mid)
     cy=Math.min(cy,Math.max(h*.87,inPlace*step(.84,1,approach))+(1-land)*h*.08)
   }
   const giver=team[1]
   put(giver.el,cx,scroll+cy,size,300)
   giver.el.style.opacity=1
   pose(giver,2,reduce.matches?0:now,-5*Math.sin(Math.PI*land))
   const hand=giver.body.getBoundingClientRect()
   const spot=q('.handoffDuck').getBoundingClientRect()
   const toss=step(.73,.96,approach)
   const jump=reduce.matches?0:Math.sin(Math.PI*toss)
   const baseX=spot.left+spot.width/2,baseY=spot.top+spot.height*.86
   let dx=lerp(hand.left+hand.width*.873,baseX,toss)
   let dy=lerp(hand.top+hand.height*.55,baseY,toss)-jump*Math.min(spot.width*.62,h*.075)
   let dw=lerp(size*.36,spot.width,toss)
   let angle=3+jump*4,shade=1-jump
   const colleague=q('.handoffFriend img')
   if(!reduce.matches){
     const nod=step(.76,.94,approach)*(1-step(.14,.32,u))
     colleague.style.transform='rotate('+(nod*-6+Math.sin(now*1.65)*1.4)+'deg) translateY('+(-2*nod)+'%)'
   }
   if(u>0){
     const photo=duckMark.getBoundingClientRect()
     const depart=step(.09,.85,u)
     const lifting=reduce.matches?0:Math.sin(Math.PI*depart)
     const tx=photo.left+photo.width*.5,ty=photo.top+photo.height*.86
     dx=lerp(baseX,tx,depart)
     dy=lerp(baseY,ty,depart)-lifting*h*.045
     dw=lerp(spot.width,photo.width,depart)
     angle=lerp(3,lensAngle,depart)+lifting*5
     shade=1-lifting
     if(!reduce.matches){
       // Go around the left side of the brief rather than through its title.
       const phone=innerWidth<=760&&innerWidth<innerHeight
       const heading=q('.chatScene h2').getBoundingClientRect()
       const gap=Math.abs(dy-.37*dw-(heading.top+heading.height*.5))
       const dodge=ease(clamp(1-(gap-.5*heading.height-.12*dw)/(dw*.77)))
       let out=step(.09,.46,u)*(1-step(.58,.85,u))
       out=Math.max(out,dodge*(1-step(.68,.85,u)))
       const slim=Math.min(dw,phone?.12*w:Math.min(86,w*.079))
       dw=lerp(dw,slim,out)
       const titleLeft=q('.chatScene h2 span').getBoundingClientRect().left
       const leftEdge=Math.max(.068*w,titleLeft-slim*.75)
       dx=lerp(dx,phone?.071*w:Math.min(dx,leftEdge),out)
       if(phone)brief.style.setProperty('--pass-duck',out.toFixed(3))
     }
   }else if(brief.style.getPropertyValue('--pass-duck'))brief.style.removeProperty('--pass-duck')
   return [dx,dy,dw,angle,shade]
 }


 // The panorama includes a sliver of the studios on either side.
 const train=import.meta.env.DEV && rail.classList.contains('train')
 let riding=train && reviewQuery.get('ride')==='1' && !reduce.matches,departAt=0
 if(riding){
   const takeOver=()=>{riding=false}
   for(const event of ['wheel','pointerdown','keydown','touchstart'])listen(window,event,takeOver,{passive:true,once:true})
   listen(document,'visibilitychange',()=>{departAt=0})
 }
 let roomTarget=0,roomFrom=0,slideStart=0
 function gallery(t){
   const scroll=clamp(-tour.getBoundingClientRect().top/Math.max(1,tour.offsetHeight-pin.offsetHeight))
   const target=Math.round(clamp((scroll-.055)/.89)*4)
   if(riding && !reduce.matches && scroll>0 && scroll<1){
     if(!departAt || target!==roomTarget)departAt=now+[3.6,6.4,4.9,4.5,4.2][target]
     if(now>=departAt){
       goRoom((target+1)%roomsEls.length,true)
       departAt=0
       return
     }
   }
   if(target!==roomTarget){
     roomFrom=travelStep
     roomTarget=target
     slideStart=now
   }
   // Settle every partial wheel or touch movement on a full room without
   // changing the page's scroll position. Direct links have no travel time.
   if(dirty||reduce.matches||scroll===0||scroll===1)roomFrom=target
   const phase=clamp((now-slideStart)/(train?1.35:.42))
   // Advance from Edit into the next Brainstorm without reversing the ride.
   const end=train && roomFrom>=roomsEls.length-1 && target===0?roomsEls.length:target
   const u=phase>=1||roomFrom===target?target:lerp(roomFrom,end,ease(phase))
   const heightBlend=clamp(Math.max(Math.min(u,3-u),u-3))
   if(dirty||u!==travelStep){
     rail.style.setProperty('--panel-height',46.875+heightBlend*35.125+(portraitStudio.matches?12:0)*clamp(1-u))
     if(u===0)dirty=true
   }
   travelStep=u
   setRoom(Math.round(u)%roomsEls.length)
   roomsEls.forEach((room,j)=>{
     let d=j-u
     if(train)d-=Math.round(d/roomsEls.length)*roomsEls.length
     if(Math.abs(d)>=(train?1.35:1)){
       if(room.style.visibility!=='hidden')room.style.visibility='hidden'
       return
     }
     room.style.visibility='visible'
     room.style.transform='translate3d('+(d*100)+'%,0,0)'
     const s=reduce.matches?0:x-.5
     room.style.setProperty('--shine',(39-d*30+s*16+Math.sin(t*.34)*5)+'%')
     $('.layer',room).style.transform='translateX('+(j<3?0:-d*.65+s*.24)+'%)'
     if(train && Math.abs(d)>=1)return

     const age=reduce.matches?5:Math.max(0,t-entered)
     if(j===1){analyze(t)}else if(j===0){tableTalk(t)}else if(j===2){
       drawScript(t)
     }else if(j===3){
       const flash=Math.max(0,1-Math.abs(age-1.57)*6,1-Math.abs(now-lastKnock-.58)*6)
       shine.style.opacity=reduce.matches?0:flash*.62
       crew[3].forEach((a,k)=>pose(a,age>3.2?0:k?1:2,t,Math.sin(t*1.57)*(k?5:-5)))
     }else{
       const tick=Math.min(2.99,editPlayer.currentTime/2)
       const idx=Math.floor(tick*6),screen=q('.monitor')
       if(editPlayer===rush&&screen.dataset.idx!=idx){screen.dataset.idx=idx;screen.src=files['rough'+idx]}

       crew[4].forEach((a,k)=>pose(a,tick<.6?0:k?1:2,t,Math.cos(t*3)*3))
     }
   })
 }

 const pinMix=q('.mix'),src=q('.seating'),srcFilm=q('.projection'),dst=q('.miniTable'),intro=q('.board .intro'),graph=q('.graph'),target=q('.takeTarget'),live=q('.live'),boardView=q('.board')
 const moments=qa('.moment'),scrub=q('.trackLine input'),inline=q('.inlinePlay'),soundBoard=q('.listen')
 const pauseIcon='<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 2h3.5v12H3zm6.5 0H13v12H9.5z"/></svg>'
 let sizes,prevMoment=-1,lastFlow=-1
 function sync(){
   const active=rush.currentTime, k=Math.min(3,Math.floor(active/2))
   if(prevMoment!==k){
     moments.forEach((m,i)=>m.setAttribute('aria-pressed',i===k))
     prevMoment=k
   }
   scrub.value=active;scrub.style.setProperty('--time',active*12.5+'%')
 }
 function updateBoardPlay(){
   inline.innerHTML=rush.paused?play:pauseIcon
   inline.setAttribute('aria-label',rush.paused?'Play preview':'Pause preview')
 }
 function syncSound(){soundBoard.setAttribute('aria-pressed',!rush.muted);soundBoard.textContent=rush.muted?'sound on':'mute'}
 listen(inline,'click',()=>pause.click())
 listen(soundBoard,'click',()=>sound.click())
 listen(scrub,'input',()=>{rush.currentTime=+scrub.value;sync()})
 moments.forEach((m,i)=>listen(m,'click',()=>{rush.currentTime=i*2;stopped=false;rush.play().catch(updateBoardPlay);sync()}))
 listen(rush,'seeked',sync)
 function place(){
   const pin=pinMix.getBoundingClientRect()
   sizes=[src,srcFilm,dst,target].map(el=>{
     const r=el.getBoundingClientRect()
     return [r.left-pin.left+r.width*.5,r.top-pin.top+r.height*.5,r.width]
   })
   stage.style.width=sizes[0][2]+'px'
   finder.style.width=sizes[1][2]+'px'
   const [sx,sy,sw]=sizes[0],[fx,fy,fw]=sizes[1]
   like.style.left=fx+fw*.334+'px';like.style.top=fy+fw*.66+'px'
   response.style.left=sx+'px';response.style.top=sy-sw*.325+'px'
 }
 function flow(loc){
   const p=clamp(-loc.top/Math.max(1,prem.offsetHeight-pinMix.offsetHeight))
   q('.heroasset').style.opacity=ease(clamp((pinMix.offsetHeight*.62-loc.top)/(.25*pinMix.offsetHeight)))
   if(!dirty&&p===lastFlow)return
   if(!sizes||dirty)place()
   lastFlow=p
   const k=reduce.matches?+(p>=.5):ease(clamp((p-.055)/.88))
   function transform(el,[x,y,w],[u,v,z]){
     const h=el===stage?w*1050/1440:w*16/9
     el.style.transform='translate3d('+(lerp(x,u,k)-w/2)+'px,'+(lerp(y,v,k)-h/2)+'px,0) scale('+lerp(1,z/w,k)+')'
   }
   transform(stage,sizes[0],sizes[2]);transform(finder,sizes[1],sizes[3])
   const reveal=reduce.matches?k:ease(clamp((p-.48)/.42)),fade=reduce.matches?k:ease(clamp((p-.085)/.27))
   live.style.opacity=1-fade;live.inert=p>.38
   boardView.style.opacity=reduce.matches?k:ease(clamp((p-.31)/.34))
   boardView.inert=p<.48
   boardView.setAttribute('aria-hidden',p<.47)
   intro.style.transform='translateY('+(1-reveal)*-10+'px)'
   graph.style.setProperty('--reveal',reveal)
   q('.timeline').style.transform='translateY('+(1-reveal)*16+'px)'
   finder.style.setProperty('--rec',1-fade)
   like.style.opacity=response.style.opacity=1-fade
   like.inert=p>.32
   stage.classList.toggle('smallteam',p>.54)
 }

 const pause=q('.pauseShow'),sound=q('.sound'),like=q('.heart'),response=q('.response')
 let stopped=reduce.matches,visibleFilm=false,quip=-1
 rush.muted=true
 const updatePlay=()=>{updateBoardPlay();pause.innerHTML=rush.paused?play:'Ⅱ';pause.setAttribute('aria-label',rush.paused?'Play film':'Pause film')}
 ;['play','pause'].forEach(ev=>listen(rush,ev,updatePlay))
 updatePlay()
 listen(pause,'click',()=>{
   if(!rush.paused){stopped=true;rush.pause()}else{stopped=false;rush.play().catch(updatePlay)}
 })
 listen(sound,'click',()=>{
   rush.muted=!rush.muted;sound.textContent=rush.muted?'sound on':'sound off'
   syncSound();if(!rush.muted){stopped=false;rush.play().catch(updatePlay)}
 })
 function burst(){
   if(reduce.matches)return
   for(let i=0;i<4;i++){
    const h=document.createElement('i');h.innerHTML=heartIcon;h.className='floatlike';like.appendChild(h)
    h.animate([{opacity:0,transform:'scale(.32)'},{opacity:1,offset:.15},{opacity:0,transform:'translate('+(-42+Math.random()*96)+'px,'+(-62-Math.random()*72)+'px) rotate('+(-25+Math.random()*50)+'deg) scale(1.1)'}],{duration:985,delay:i*105,easing:'ease-out',fill:'both'}).onfinish=()=>h.remove()
   }
 }
 listen(like,'click',()=>{const on=like.getAttribute('aria-pressed')!=='true';like.setAttribute('aria-pressed',on);if(on)burst()})
 const monitor=q('.monitor')
 // The round-table story has its own silent 5.8s short. Reuse the Edit controls
 // and leave the original premiere movie and its soundtrack independent.
 const clipCut=import.meta.env.DEV ? q('#tour .paperclipCut') : null
 let editPlayer=rush
 let lifting=false
 function lift(loc,on){
   const h=pinMix.offsetHeight, p=clamp(1-loc.top/h)
   const k=reduce.matches?+(p>.63):ease(clamp((p-.042)/.906))
   const r=monitor.getBoundingClientRect(),[fx,fy,w]=sizes[1]
   const cx=r.left+r.width/2,cy=r.top+r.height/2
   const X=lerp(cx,fx,k),Y=lerp(cy+p*h*.88,fy+.10*loc.top,k)
   const f=ease(clamp((p-.67)/.25))
   pinMix.style.setProperty('--raise',-loc.top*.90+'px')
   monitor.parentNode.style.setProperty('--exported',ease(clamp((p-.07)/.22)))
   finder.style.transform='translate3d('+(X-w/2)+'px,'+(Y-loc.top-w*8/9)+'px,0) scale('+lerp(r.width/w,1,k)+')'
   finder.style.setProperty('--edge',k)
   finder.style.setProperty('--rec',f)
   finder.style.setProperty('--land',f)
   live.style.opacity=like.style.opacity=f
   response.style.opacity=on?f:0
   stage.style.opacity=innerWidth<=760?f:ease(clamp((p-.405)/.335))
   live.inert=like.inert=stage.inert=f<.5
   boardView.style.opacity=0;boardView.inert=true
   finder.inert=p<.85
 }
 function showEditTime(){
   const at=Math.min(+cutRange.max,editPlayer.currentTime)
   strip.style.left=(at/cutRange.max*100)+'%'
   if(Math.abs(cutRange.valueAsNumber-at)>.005)cutRange.value=at
   const text='00:'+at.toFixed(1).padStart(4,'0')
   if(cutClock.textContent!==text)cutClock.textContent=text
   const take=String(editPlayer===clipCut ? (at<47/30 ? 0 : at<86/30 ? 1 : 2) : Math.floor(at/2))
   if(monitor.parentNode.dataset.take!==take)monitor.parentNode.dataset.take=take
 }
 function screenTime(t){
   const loc=prem.getBoundingClientRect(),h=pinMix.offsetHeight
   const player=clipCut && !loc.height ? clipCut : rush
   if(player!==editPlayer){
     editPlayer.pause()
     editPlayer=player
     visibleFilm=false
     cutState()
   }
   const edit=travelStep>=3.999&&travelStep<=4&&loc.top>0
   // The round-table story goes straight to Canvas, with no premiere to lift into.
   const inStudio=!loc.height&&currentRoom===4&&seen.has(tour)&&pin.getBoundingClientRect().bottom>0
   const on=loc.top<h*.075&&loc.bottom>innerHeight*.37
   if(edit!==lifting){
     lifting=edit;lastFlow=-1
     monitor.style.opacity=edit?0:1
     if(!edit){
       pinMix.style.removeProperty('--raise')
       monitor.parentNode.style.removeProperty('--exported')
       finder.style.setProperty('--edge',1);finder.style.setProperty('--land',1)
       stage.style.opacity=1;finder.inert=stage.inert=false
     }
   }
   if(dirty||seen.has(prem)||on||edit||lastFlow<0)flow(loc)
   if(edit)lift(loc,on)
   if(on&&!released)released=true
   const run=on||edit||inStudio
   if(on&&scrubbedInEdit){
     scrubbedInEdit=false;stopped=false;rush.currentTime=0;rush.play().catch(updatePlay)
   }
   if(run!==visibleFilm){
     visibleFilm=run
     if(run&&!stopped)editPlayer.play().catch(editPlayer===rush?updatePlay:cutState)
     else if(!run)editPlayer.pause()
   }
   if(!on&&!rush.muted){rush.muted=true;sound.textContent='sound on';syncSound()}
   if(edit||inStudio)showEditTime()
   if((edit||inStudio)&&!on){
     quip=-1
     if(editPlayer===clipCut)return
     if((inStudio||!released||loc.top>=h*.92)&&rush.currentTime>=5.8&&!rush.seeking)rush.currentTime=0
     meter.style.transform='scaleX('+clamp(rush.currentTime/8)+')'
     return
   }
   if(!seen.has(prem)&&!on)return
   sync()
   round(stage,t,false)
   const s=rush.currentTime,idx=s<.6?-1:s<2.78?0:s<4.52?1:s<6.55?2:3
   meter.style.transform='scaleX('+clamp(s/8)+')'
   if(idx!==quip){
     quip=idx;response.hidden=idx<0
     if(idx<0)return
     response.textContent=['where is this?','the shades 😭','send me the pin.','wait. a bathtub?!'][idx]
     response.classList.toggle('swap',idx%2===1)
     if(!reduce.matches&&!edit&&lastFlow<.09)response.animate([{opacity:0,transform:'translateY(6px) scale(.94)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.18,.8,.24,1)'})
     if(idx===3&&on&&lastFlow<.09)burst()
   }
 }
 let scrubbedInEdit=false
 const cutRange=q('.strip input'),cutToggle=q('.editToggle'),cutClock=q('.editControls time')
 function cutState(){
   cutToggle.innerHTML=editPlayer.paused?play:pauseGlyph
   cutToggle.setAttribute('aria-label',editPlayer.paused?'Play edit preview':'Pause edit preview')
 }
 for(const player of [rush,clipCut].filter(Boolean)){
   listen(player,'play',cutState)
   listen(player,'pause',cutState)
 }
 cutState()
 listen(cutToggle,'click',()=>{
   if(editPlayer.paused && editPlayer.currentTime>=5.76)editPlayer.currentTime=0
   scrubbedInEdit=false
   if(editPlayer===rush){pause.click();return}
   stopped=!editPlayer.paused
   if(stopped)editPlayer.pause()
   else editPlayer.play().catch(cutState)
 })
 listen(cutRange,'input',()=>{
   stopped=true;editPlayer.pause()
   scrubbedInEdit=editPlayer===rush
   editPlayer.currentTime=Number(cutRange.value)
   showEditTime()
 })

 const reelWall=q('.reelWall'),cards=qa('.reel'),arrows=qa('.browse button'),caption=q('.observation')
 const reelUrls=new Map(),reelBlobs=new Map()
 function fileFor(i){return files['clip'+reels[i][0]]} /* react: a clip is a file now, not text to unpack */
 let chosen=0,previewCard=-1,activated=0,swiping=null,swiped=false,wallAnimated=false
 const demo=document.createElement('video')
 demo.muted=true;demo.loop=true;demo.playsInline=true;demo.setAttribute('aria-hidden','true')
 const wrap=i=>(i+cards.length)%cards.length
 const distance=(i)=>wrap(i-chosen+4)-4
 function previewOff(){
   if(previewCard===-1)return
   demo.pause();demo.remove();previewCard=-1
 }
 function checkPreview(){
   const r=reelWall.getBoundingClientRect()
   if(reduce.matches||r.bottom<90||r.top>innerHeight-100||swiping){previewOff();return}
   if(previewCard!==chosen&&performance.now()-activated>270){
     previewCard=chosen;demo.poster=files['cover'+reels[chosen][0]];demo.src=fileFor(chosen)
     cards[chosen].prepend(demo);demo.play().catch(()=>{})
   }
 }
 function drawReels(delta=0){
   const step=cards[0].offsetWidth
   cards.forEach((el,i)=>{
     const offset=distance(i),v=offset+delta,d=Math.abs(v),z=clamp(d),sign=Math.sign(v)
     const wi=step*(1-.075*z)
     const center=step*(.962*Math.abs(v)+.045*z+.008*d*d)
     el.style.transform='translate3d('+sign*center+'px,0,0) perspective('+(step*3.5)+'px) rotateY('+(-sign*d*8.1)+'deg) scale('+(wi/step)+','+(1-.093*z+Math.min(3,d)*d*.031)+')'
     el.style.zIndex=String(10-Math.round(d));el.style.opacity=d>=3.9?'0':'1'
     el.style.setProperty('--tint',Math.min(.36,.088*d))
     el.setAttribute('aria-pressed',i===chosen)
     el.setAttribute('aria-label',(i===chosen?'Play ':'Show ')+reels[i][1])
     el.tabIndex=i===chosen?0:-1
   })
 }
 function pick(i){
   previewOff();chosen=wrap(i);activated=performance.now()
   drawReels();caption.textContent=reels[chosen][2]
   if(reelWall.contains(document.activeElement))cards[chosen].focus({preventScroll:true})
   if(!reduce.matches&&wallAnimated)caption.animate([{opacity:.2,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:310})
   wallAnimated=true
 }
 const hookLines=['My $2 luxury vacation.','I said “walk” once.','Your turn. Take the headphones.','What’s for lunch?','POV: you’re the shopping cart.','A little too much screen time?','The longest second in a race.','Before anyone yells “action”…','Wait for the last page.','Who’s behind the headlines?']
 // Use the exact same source clip for the preview, the selected card and Canvas.
 function applyTemplate(i,opening='',fromLibrary=false){
   const [id,label,line]=reels[i]
   fileFor(i)
   const name=templateLibrary.find(item=>item[0]===id)?.[1]||label
   const count=originalCount(id)
   /* react: the canvas demo still gets the clip and its cover as data, as before */
   Promise.all([asBlob(fileFor(i)),asData(files['cover'+id])]).then(([clip,image])=>openCanvas(false,{kind:'2mv-reference',id,label:fromLibrary?name:label,line,opening,clip,image,duration:files['seconds'+id],views:count.demo?'':count.value,fromLibrary}))
 }
 function showLibrary(){
   stopGuide()
   const ids=templateLibrary.map(t=>t[0])
   const references=vistaPreview&&currentRoom===1?'<button type="button" class="sourceLink">References '+arrow+'</button>':''
   openView('viralShelf studioSheet',closeIcon+'<header><h3>Viral templates</h3><p>Pick a format. 2mv brings the original clip into Canvas so you can adapt it to your product.</p><small>'+metricNote(ids)+references+'</small></header><div class="viralGrid">'+ids.map(templateCard).join('')+'</div>')
   if(references) $('.sourceLink',box).onclick=showReferences
   $('.close',box).focus({preventScroll:true})
 }
 function handleTemplate(e){
   const button=e.target.closest('[data-template-id],[data-preview-id]')
   if(!button)return
   stopGuide()
   const i=sourceIndex(+(button.dataset.previewId||button.dataset.templateId))
   if(i<0)return
   if(button.dataset.previewId)fullReel(i,true)
   else applyTemplate(i,'',true)
 }
 if(!vistaPreview)listen(q('.openLibrary'),'click',showLibrary)
 listen(q('.shortList'),'click',handleTemplate)
 /* the template row after "our own accounts" (and any other shelf drawn later): the same two actions */
 listen(root,'click',e=>{if(e.target.closest('[data-template-shelf]'))handleTemplate(e)})
 listen(box,'click',handleTemplate)
 listen(document,'2mv-library',showLibrary)

 function fullReel(i,fromLibrary=false,studio=fromLibrary){
   previewOff()
   const [id,label,line]=reels[i],isZoom=i===0
   openView('cinema exampleModal'+(studio?' studioSheet':''),closeIcon+'<div class="templateMedia"><video playsinline controls class="finalFilm" poster="'+files['cover'+id]+'"></video><span class="hookCaption" hidden></span></div><aside><small class="origin">2mv clip library</small><h3>'+(fromLibrary?templateLibrary.find(t=>t[0]===id)[1]:label+'.')+'</h3><div class="compare" role="group" aria-label="Compare clips"><button aria-pressed="true">original</button><button aria-pressed="false">'+(isZoom?'duck version':'new hook')+'</button></div><p>'+line+'</p><div class="browse"><button aria-label="Previous clip">'+chevron+'</button><button aria-label="Next clip">'+chevron+'</button></div>'+action('Use this template')+(fromLibrary?'<button type="button" class="toLibrary">All templates</button>':'')+'</aside>')
   if(fromLibrary){
     $('.toLibrary',box).onclick=showLibrary
     $('.close',box).focus({preventScroll:true})
   }
   const v=$('video',box),title=$('.hookCaption',box),choices=$$('.compare button',box)
   let alt=false,lead=false,start=0
   title.textContent=hookLines[i]
   const update=()=>{
     if(!lead)return
     if(v.currentTime>=start+1.85||v.ended||v.currentTime<start-.12){
        lead=false;title.hidden=true
        if(!v.seeking&&v.currentTime>=start+1.85)v.currentTime=1.85
     }
   }
   function playCut(flag){
     alt=flag;lead=alt&&!isZoom
     choices.forEach((b,n)=>b.setAttribute('aria-pressed',n===+alt))
     title.hidden=!lead
     const src=flag&&isZoom?movies[0]:fileFor(i)
     if(v.src!==src){v.src=src;v.poster=flag&&isZoom?files.first:files['cover'+id]}
     function begin(){
       $('.origin',box).textContent=(flag&&isZoom?'2mv example':'2mv clip library')+' · '+Math.round(v.duration)+'s'

       start=lead?Math.max(0,Math.min(v.duration-2.1,v.duration*[0,.56,.43,.56,.35,.64,.27,.46,.39,.32][i])):0
       v.currentTime=start;v.play().catch(()=>{})
     }
     v.onloadedmetadata=null
     if(v.readyState>=1)begin();else v.onloadedmetadata=begin
   }
   v.ontimeupdate=update
   choices.forEach((b,j)=>b.onclick=()=>playCut(!!j))
   playCut(false)
   $$('aside .browse button',box).forEach((b,j)=>b.onclick=()=>{
     if(!fromLibrary){pick(i+(j?1:-1));fullReel(chosen,false,studio);return}
     const k=templateLibrary.findIndex(t=>t[0]===id),length=templateLibrary.length
     fullReel(sourceIndex(templateLibrary[(k+(j?1:-1)+length)%length][0]),true)
   })
   $('[data-start]',box).onclick=()=>{
     if(alt&&isZoom){loadCut(0,false);openCanvas(true);return}
     applyTemplate(i,alt?hookLines[i]:'',fromLibrary)
   }
   dispose=()=>{v.onloadedmetadata=v.ontimeupdate=null;v.pause();v.removeAttribute('src');v.load()}
 }
 pick(0)
 arrows.forEach((b,j)=>listen(b,'click',()=>pick(chosen+(j?1:-1))))
 cards.forEach((b,j)=>listen(b,'click',e=>{if(!swiped||!e.detail)j===chosen?fullReel(j):pick(j)}))
 listen(reelWall,'keydown',e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pick(chosen+(e.key==='ArrowLeft'?-1:1))}
   if(e.key==='Enter'&&e.target===reelWall)fullReel(chosen)
 })
 listen(reelWall,'pointerdown',e=>{if(e.button===0){swiping={x:e.clientX,y:e.clientY,id:e.pointerId};swiped=false}})
 listen(reelWall,'pointermove',e=>{
   if(!swiping||e.pointerId!==swiping.id)return
   const dx=e.clientX-swiping.x
   if(!swiped&&(Math.abs(dx)<9||Math.abs(dx)<Math.abs(e.clientY-swiping.y)))return
   swiped=true;reelWall.setPointerCapture(e.pointerId);reelWall.classList.add('panning')
   drawReels(clamp(dx/cards[0].offsetWidth,-1.4,1.4))
 })
 function release(e){
   if(!swiping)return
   const dx=e.clientX-swiping.x;swiping=null
   reelWall.classList.remove('panning')
   if(swiped)pick(chosen+(Math.abs(dx)<25||e.type==='pointercancel'?0:dx>0?-1:1))
 }
 listen(window,'pointerup',release);listen(window,'pointercancel',release)
 listen(window,'resize',()=>drawReels())

 listen(window,'resize',()=>{dirty=true})
 listen(root,'click',e=>{if(e.target.closest('a[data-start]'))e.preventDefault()})
 listen(document,'visibilitychange',()=>{visibleFilm=false;editPlayer.pause();previewOff();setScanPlayback(false)})
 function loop(ts){
   id=requestAnimationFrame(loop)
   if(document.hidden||box.open||session?.open){
     if(!editPlayer.paused)editPlayer.pause()
     visibleFilm=false;previewOff();setScanPlayback(false);return
   }
   if(joining)advanceJoin(ts)
   const moving=scrollY!==oldTop
   if(!dirty&&!moving&&ts-last<1000/32)return
   now=Math.max(0,(ts-start)/1000);last=ts;oldTop=scrollY
   const t=reduce.matches?0:now
   x=lerp(x,reduce.matches?.5:rawX,.19);y=lerp(y,reduce.matches?.5:rawY,.19)
   if(guiding)runGuide()
   answer()
   if(moving||dirty||seen.has(tour))gallery(t)
   if(dirty||moving)trackTrust()
   if(dirty||moving||scrollY<tourEnd+innerHeight)transport(t)
   screenTime(t)
   checkPreview()
   dirty=false
 }
 document.fonts.ready.then(()=>dirty=true)
 // Review links can open directly to a chapter and switch finishes in the same shot.
 const finishPicker=document.createElement('div')
 finishPicker.className='finishPicker'
 finishPicker.setAttribute('role','group')
 finishPicker.setAttribute('aria-label','Room finishes')
 finishPicker.innerHTML='<button data-room-look="white" aria-label="White rooms" title="Porcelain white"><i></i>White</button><button data-room-look="oak" aria-label="Oak rooms" title="Oak and aluminium"><i></i>Oak</button>'
 if(new URLSearchParams(location.search).has('compare')){
   q('.tracker').after(finishPicker)
   q('.roomhead').classList.add('comparing')
 }
 function changeFinish(finish){
   document.documentElement.dataset.roomStyle=finish
   qa('[data-room-look]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.roomLook===finish))
   qa('.room [data-art]').forEach(im=>{
     const next=surfaceSrc(im.dataset.art,isDay(),finish)
     if(im.getAttribute('src')!==next)im.src=next
   })
 }
 qa('[data-room-look]').forEach(btn=>listen(btn,'click',()=>changeFinish(btn.dataset.roomLook)))
 changeFinish(document.documentElement.dataset.roomStyle)
 function jumpToRoom(){
    // Manual scroll restoration also applies to browser Back and Forward.
    if(location.hash==='#team'||location.hash==='#tour'){
      cancelJoin()
      const section=location.hash==='#team'?teamRoot:tour
      section.scrollIntoView({behavior:reduce.matches?'instant':'smooth'})
      return
    }
    // Bookmarks from the two-screen opening now land on the conversation.
    if(location.hash==='#handoff')return brief.scrollIntoView({behavior:'instant'})
    const browsing=location.hash==='#templates'
    const index=browsing?1:['#brainstorm','#research','#script','#film','#edit'].indexOf(location.hash)
    if(index<0)return
    const length=tour.offsetHeight-pin.offsetHeight
    scrollTo({top:tour.offsetTop+length*(.055+index*.89/4),behavior:'instant'})
    dirty=true
    if(browsing)showLibrary()
 }
 listen(window,'hashchange',jumpToRoom)
 requestAnimationFrame(()=>{
   const section=document.getElementById(location.hash.slice(1))
   if(section===proofRoot||(!location.hash&&autoProof))centerProof()
   else if(section&&root.contains(section))section.scrollIntoView({behavior:'instant'})
   else jumpToRoom()
 })

 // Keep editorial details off the room wall.
 listen(q('.firstTake'),'click',()=>{
   stopGuide()
   if(KIND_ROOMS){
     // The sheet speaks of what is promoted (story/kind.ts): its first take, its lines and its storyboard.
     const set=SETS[kindNow()],panel=i=>'<img alt="" draggable="false" src="'+set.board[i].img+'">'
     openView('newProject scriptNotes studioSheet',closeIcon+'<h3>why rewrite it?</h3><p>“'+set.first.replace(/\.$/,'')+'” gives the whole idea away. 2mv rewrites the opening to make viewers curious.</p>'+
       '<div class="newLine">'+panel(0)+'<div><b>'+set.lines[0]+'</b><span>The hook opens a question instead of answering one.</span></div></div>'+
       '<div class="newLine">'+panel(2)+'<div><b>02–05s · build suspense</b><span>'+set.lines[1]+' '+set.lines[2]+' '+set.lines[3]+'</span></div></div>'+
       '<div class="newLine">'+panel(4)+'<div><b>06s · pay it off</b><span>'+set.lines[4]+'</span></div></div>')
     return
   }
   openView('newProject scriptNotes studioSheet',closeIcon+'<h3>why rewrite it?</h3><p>“Here’s a rubber duck” gives the whole idea away. 2mv rewrites the opening to make viewers curious.</p>'+
     '<div class="newLine">'+image(variant?'alt':'rough2')+'<div><b>“'+hookTexts[variant]+'”</b><span>'+(variant?'The question invites a guess.':'Two dollars for a luxury trip? The price sets up a puzzle.')+'</span></div></div>'+
     '<div class="newLine">'+image('rough11')+'<div><b>02–06s · build suspense</b><span>Shades drop on the beat. The close crop keeps the illusion alive.</span></div></div>'+
     '<div class="newLine">'+image('wide0')+'<div><b>06–08s · pay it off</b><span>Pull back. The private pool is a bathtub, and the toy makes the joke work.</span></div></div>')
 })
 function feedback(){
   const text=q('.postSignal')
   text.textContent=variant?'Same ending, new question. Compare how many viewers stay past two seconds.':'2mv can change the first two seconds and keep the rest of your video intact.'
   const btn=document.createElement('button')
   btn.textContent='compare results'
   btn.onclick=compareResults
   text.append(' ',btn)
 }
 // Optional manual comparison, no fabricated post or analytics.
 const observed=['','']
 function compareResults(){
   openView('newProject resultsNote',closeIcon+'<h3>which hook held attention?</h3><p>After posting both cuts, enter the percentage still watching at two seconds. Use the same platform and time window.</p>'+
    '<form>'+hookTexts.map((hook,i)=>'<label>'+image(i?'alt':'first')+'<b>'+hook+'</b><input aria-label="Version '+(i?'B':'A')+' retention" type="number" min="0" max="100" step="any" inputmode="decimal" placeholder="—" required>%</label>').join('')+
    '<output aria-live="polite"></output><button class="go" type="submit">compare</button></form><small>Manual comparison · no accounts connected.</small>')
   const form=$('form',box),inputs=$$('input',form),output=$('output',form),button=$('button',form)
   let pickCut=-1
   function check(){
     pickCut=-1;button.textContent='compare';output.textContent=''
     if(!inputs.every(el=>el.validity.valid))return
     const [a,b]=inputs.map(el=>el.valueAsNumber)
     if(a===b){
       output.textContent='Both held the same share. Check completions or clicks before choosing.'
       button.textContent='back to canvas';return
     }
     pickCut=+(b>a)
     const diff=Math.abs(b-a).toLocaleString('en-US',{maximumFractionDigits:3})
     output.textContent='Two-second retention was '+diff+' percentage point'+(diff==='1'?'':'s')+' higher with the '+(pickCut?'question.':'$2 opening.')
     button.textContent='preview this version'
   }
   inputs.forEach((field,i)=>{field.value=observed[i];field.oninput=()=>{observed[i]=field.value;check()}})
   form.onsubmit=e=>{e.preventDefault();check();box.close();if(pickCut!==-1)loadCut(pickCut)}
   check()
 }
 feedback()
 function downloadNote(name,body){
   const link=document.createElement('a')
   const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
   link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 const rolesButtons=qa('[data-audience]'),caseArt=q('.fileArt'),caseAction=q('.caseAction')
 function showCase(i){
   const [,heading,pain,line,id,actionName]=audiences[i]
   rolesButtons.forEach((btn,n)=>btn.setAttribute('aria-pressed',i===n))
   q('.caseCopy h3').textContent=heading
   q('.caseKinds').hidden=i!==1
   q('.casePain').textContent=pain
   q('.caseSolution').textContent=line
   const [stock,job,...beats]=folders[i]
   const mascot=beats.pop()
   q('.portfolioFiles').style.setProperty('--stock',stock)
   q('.takePaper').innerHTML='<div>2mv &nbsp; / &nbsp; TAKE 0'+(1+i)+'</div><h3>'+job+'</h3>'+beats.map((step,j)=>'<p><b>0'+(j+1)+'</b>'+step+'</p>').join('')
   const thumb=i===4?files.first:i===5?files.rough8:files['cover'+id]
   const fileClip=q('.fileClip')
   fileClip.innerHTML='<video playsinline muted loop preload="none"></video><i>'+play+'</i>'
   const film=$('video',fileClip)
   film.poster=thumb
   film.setAttribute('aria-hidden','true')
   fileClip.setAttribute('aria-label',i>=4?'Watch the 2mv example':actionName)
   fileClip.onclick=()=>i>=4?movie(0):fullReel(sourceIndex(id))
   fileClip.onpointerenter=()=>{
     if(!reduce.matches){
       film.src=i>=4?srcMovie:fileFor(sourceIndex(id));film.muted=true;film.play().catch(()=>{})
     }
   }
   fileClip.onpointerleave=()=>film.pause()
   q('.seal').innerHTML=image('a'+mascot+'0')
   caseAction.innerHTML=actionName+arrow
   caseAction.onclick=()=>{
     if(i===4){q('#canvas').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});return}
     if(i===5){
       downloadNote('2mv-creator-brief.txt',['2mv   /   Duck vacation','Vertical video · 9:16 · 8 seconds',offer()[1],'',
         ...shots.map(([label,line,direction],j)=>'0'+j*2+'s   '+label+'\n'+line+'\n'+direction+'\n'),
         'Keep the bath toy in focus. Use your own footage and voice.'].join('\n'))
       return
     }
     fullReel(sourceIndex(id))
   }
   if(!reduce.matches)[...caseArt.children].forEach((el,n)=>el.animate([{opacity:0,translate:'0 38px',rotate:'0deg'},{opacity:1,translate:'0 0',rotate:getComputedStyle(el).rotate}],{duration:440,delay:n*55,fill:'backwards',easing:'cubic-bezier(.21,.84,.28,1)'}))
 }
 rolesButtons.forEach((btn,i)=>{
   listen(btn,'click',()=>showCase(i))
   listen(btn,'keydown',e=>{
     const n=rolesButtons.length
     const dest={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]
     if(dest===undefined)return
     e.preventDefault()
     rolesButtons[dest].focus({preventScroll:true})
     showCase(dest)
   })
 })
 showCase(0)
 listen(q('.managed'),'click',()=>{
   openView('newProject serviceNote',closeIcon+'<h3>need a hand with posting?</h3><p>Account management is a separate service. Tell the team about your brand, channels and posting schedule.</p>'+
    '<form><textarea aria-label="Account management request" rows="4" maxlength="2000" placeholder="My brand, channels and goals…" required></textarea><button class="go">'+(facts.contact?'prepare email':'download request')+'</button></form><small>'+(facts.contact?'Review your draft before sending.':'Local demo · saves a draft without sending it.')+'</small>')
   $('form',box).onsubmit=e=>{
     e.preventDefault()
     const body=$('textarea',box).value.trim()
     if(!body)return
     if(facts.contact)location.href='mailto:'+facts.contact+'?subject=Account%20management&body='+encodeURIComponent(body)
     else downloadNote('2mv-account-request.txt','2mv account management inquiry\n\n'+body)
   }
 })

 const changeTry=()=>{
   const key=brief.dataset.story
   if(key==='feed'){
     const post=q('.phoneFeed'),gone=post.classList.toggle('gone')
     q('.swipeHint').textContent=gone?'↻  back to the duck':'↑  swipe up'
     post.setAttribute('aria-label',gone?'Return to duck post':'Scroll past the product post')
   }
   if(key==='pile'){
     takeNumber=(takeNumber+6)%7
     lensAngle=[8,12,20,23,27,30,3][takeNumber]
     q('.lastPic').style.setProperty('--tint',['#fce2ac','#dcd2ff','#c6e3fe','#f3d0db','#e0f8cd','#ffdbc9','#c4e5ee'][takeNumber])
     q('.lastPic small').textContent='duck_final_v'+(takeNumber+1)+'.mov'
     if(!reduce.matches)q('.draftStack').animate([{rotate:'0deg'},{rotate:'-5deg',scale:.95},{rotate:'0deg'}],{duration:330})
   }
   if(key==='blank'){
     const prompts=['A duck on a pink backdrop','A cinematic product close-up','A duck in soft morning light','']
     const i=takeNumber++%4
     q('.promptBox input').value=prompts[i]
     q('.promptFile').style.background=['#ffdbdf','#dee1ff','#ffedae','#c3e6f2'][i]
     lensAngle=[1,7,26,3][i]
   }
   dirty=true
 }
 listen(briefWrap,'click',e=>{
   if(e.target.closest('[data-try]'))changeTry()
   const button=e.target.closest('[data-question]')
   if(button){
     qa('[data-question]').forEach(b=>b.setAttribute('aria-pressed',b===button))
     q('.storyQuestion').textContent=conceptLines[+button.dataset.question][1]
   }
 })
 let feedStart=0
 listen(briefWrap,'touchstart',e=>{feedStart=e.touches[0].clientY},{passive:true})
 listen(briefWrap,'touchend',e=>{
   if(!e.target.closest('.phoneFeed'))return
   const dy=feedStart-e.changedTouches[0].clientY
   if(Math.abs(dy)>32 && (dy>0)!==q('.phoneFeed').classList.contains('gone'))changeTry()
 },{passive:true})
 listen(briefWrap,'wheel',e=>{
   if(e.target.closest('.phoneFeed')&&e.deltaY>8&&!q('.phoneFeed').classList.contains('gone'))changeTry()
 },{passive:true})
 function plotRetention(){
   const slider=q('.retention input')
   if(!slider)return
   const path=q('.chartPath'),fraction=+slider.value/60
   let lo=0,hi=path.getTotalLength()
   for(let j=0;j<12;j++){
     const mid=(lo+hi)*.5
     if(path.getPointAtLength(mid).x<400*fraction)lo=mid
     else hi=mid
   }
   q('.needle').style.left=fraction*100+'%'
   q('.needle').style.top=path.getPointAtLength(lo).y/135*100+'%'
   q('.needle b').textContent=(slider.value/10).toFixed(1)+'s'
   lensAngle=Math.round(32*fraction)
   dirty=true
 }
 listen(briefWrap,'input',e=>{if(e.target.closest('.retention'))plotRetention()})
 plotRetention()
 let railStart=null
 listen(rail,'touchstart',e=>{
   railStart=e.touches.length===1&&!e.target.closest('input,.study,.writingDesk')?e.touches[0]:null
 },{passive:true})
 listen(rail,'touchend',e=>{
   if(!railStart)return
   const dx=e.changedTouches[0].clientX-railStart.clientX,dy=e.changedTouches[0].clientY-railStart.clientY
   if(Math.abs(dx)>45&&Math.abs(dx)>1.6*Math.abs(dy))goRoom(currentRoom-Math.sign(dx))
   railStart=null
 },{passive:true})
 function makePicker(labels,startIndex,apply,top=false){
     const picker=document.createElement('nav')
     picker.className='proto-picker';picker.hidden=true;picker.setAttribute('aria-label','Prototype variants')
     if(top)picker.dataset.position='top'
     picker.innerHTML='<span class="proto-picker-highlight" aria-hidden="true"></span>'+labels.map(label=>'<button class="proto-picker-item">'+label+'</button>').join('')+
       '<span class="proto-picker-divider" aria-hidden="true"></span><button class="proto-picker-item proto-picker-replay" aria-label="Replay animation (R)">↻</button>'
     root.appendChild(picker)
     const items=$$('.proto-picker-item:not(.proto-picker-replay)',picker),highlight=$('.proto-picker-highlight',picker)
     let current=startIndex
     function move(){
       const el=items[current]
       highlight.style.width=el.offsetWidth+'px'
       highlight.style.transform='translateX('+el.offsetLeft+'px)'
       picker.style.zoom=Math.min(1,(innerWidth-12)/picker.offsetWidth)
     }
     function choose(i,change=true){
       if(i<0||i>=items.length)return
       current=i
       items.forEach((el,j)=>{
         el.toggleAttribute('data-active',j===i)
         if(j===i)el.setAttribute('aria-current','true')
         else el.removeAttribute('aria-current')
       })
       if(change)apply(i)
       move()
     }
     items.forEach((el,i)=>listen(el,'click',()=>choose(i)))
     listen($('.proto-picker-replay',picker),'click',()=>choose(current))
     listen(window,'resize',()=>{if(!picker.hidden)move()})
     return {picker,show(){
       picker.hidden=false;choose(current,false)
       requestAnimationFrame(()=>requestAnimationFrame(()=>picker.setAttribute('data-ready','')))
     },key(k){
       if(k==='ArrowLeft')choose((current+items.length-1)%items.length)
       if(k==='ArrowRight')choose((current+1)%items.length)
       if(k.toLowerCase()==='r')choose(current)
       if(/^[1-5]$/.test(k))choose(Number(k)-1)
     }}
   }
 if(exploration){
   let activePicker
   function updateReview(key,value,hash){
     const url=new URL(location.href)
     url.searchParams.set(key,value);url.hash=hash
     if(key==='v')url.searchParams.delete('brief')
     try{history.replaceState(null,'',url)}catch{}
   }
   const concepts=makePicker(['Feed','Blank','Pile','Drop','Edit'],openingIDs.indexOf(firstBrief),i=>{
     const key=openingIDs[i]
     brief.dataset.story=key;briefWrap.innerHTML=briefScene(key)
     duckMark=q('.duckSpot');violet=null;lensAngle=3;takeNumber=6;dirty=true;plotRetention()
     brief.scrollIntoView({behavior:'instant'})
     updateReview('v',i+1,'brief')
   })
   const navigation=makePicker(['Stories','Filmstrip','Dock'],navTypes.indexOf(pin.dataset.nav),i=>{
     const replay=pin.dataset.nav===navTypes[i]
     pin.dataset.nav=navTypes[i];dirty=true
     updateReview('nav',navTypes[i],rooms[currentRoom][1])
     if(!reduce.matches)q('.tabs').animate([{translate:'0 6px',opacity:.4},{translate:'none',opacity:1}],{duration:270})
     if(replay&&currentRoom===1)restartStudy(true)
     if(replay&&currentRoom===2)resetScript()
   },true)
   function displayReview(){
     const b=brief.getBoundingClientRect(),g=tour.getBoundingClientRect()
     const next=g.top<innerHeight*.18&&g.bottom>innerHeight*.78?navigation:b.top<innerHeight*.48&&b.bottom>innerHeight*.52?concepts:null
     if(next===activePicker)return
     if(activePicker)activePicker.picker.hidden=true
     activePicker=next
     next?.show()
   }
   listen(window,'scroll',displayReview,{passive:true});listen(window,'resize',displayReview)
   requestAnimationFrame(displayReview)
   listen(document,'keydown',e=>{
     if(box.open||session?.open||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable],.reelWall'))return
     activePicker?.key(e.key)
   })
 }


 // The same section can be inspected in isolation or at its natural height.
 const proofRoot=q('#proof'),proofInner=q('.proofInner')
 const autoProof=reviewQuery.has('proof')
 const reviewProof=!exploration&&!reviewQuery.has('compare')&&!reviewQuery.has('clean')
 let proofIndex=firstProof(),isolated=reviewProof&&(autoProof||location.hash==='#proof')&&reviewQuery.get('view')!=='page'
 let proofReady=false,proofOn=false
 let proofPicker,contextSwitch
 const proofVideo=document.createElement('video')
 proofVideo.muted=true;proofVideo.playsInline=true;proofVideo.loop=true
 proofVideo.setAttribute('aria-hidden','true')
 let activeSample=null
 function stopProofClip(){
   if(!activeSample)return
   proofVideo.pause()
   proofVideo.remove()
   activeSample.classList.remove('onAir')
   activeSample=null
 }
 listen(proofVideo,'playing',()=>{if(activeSample&&!proofVideo.paused)activeSample.classList.add('onAir')})
 listen(document,'visibilitychange',stopProofClip)
 listen(window,'blur',stopProofClip)
 listen(proofRoot,'pointerover',e=>{
   if(reduce.matches||e.pointerType==='touch'||box.open)return
   const el=e.target.closest('[data-proof-clip]')
   if(!el||el===activeSample)return
   stopProofClip()
   activeSample=el
   el.append(proofVideo)
   proofVideo.src=fileFor(sourceIndex(+el.dataset.proofClip))
   proofVideo.play().catch(()=>{if(activeSample===el)stopProofClip()})
 })
 listen(proofRoot,'pointerout',e=>{if(activeSample&&!activeSample.contains(e.relatedTarget))stopProofClip()})
 listen(proofRoot,'click',e=>{
   const el=e.target.closest('[data-proof-clip]')
   if(!el)return
   stopProofClip()
   const clipId=Number(el.dataset.proofClip),idx=sourceIndex(clipId)
   openView('playbookFilm',closeIcon+`<video controls autoplay playsinline poster="${files['cover'+clipId]}" aria-label="${reels[idx][1]} example" src="${fileFor(idx)}"></video><aside><strong>${reels[idx][1]}</strong><p>${reels[idx][2]}</p></aside>`)
   const film=$('video',box)
   film.play().catch(()=>{})
   dispose=()=>{film.pause();film.removeAttribute('src');film.load()}
 })
 function centerProof(){
   alignProofAnchor()
   window.scrollTo({top:proofPeak(),behavior:'instant'})
   dirty=true
 }
 function revealProof(){
   proofReady=true
   proofInner.getAnimations({subtree:true}).filter(a=>a.id==='proofReveal').forEach(a=>a.cancel())
   if(reduce.matches)return
   const motion=(el,frames,duration,delay)=>el.animate(frames,{id:'proofReveal',duration,delay,fill:'backwards',easing:'cubic-bezier(.21,.82,.26,1)'})
   if(proofIndex===3){
     qa('#proof [data-line]').forEach((row,i)=>{
       motion(row,[{opacity:.11,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],620,300*i)
     })
     motion(q('#proof mark'),[{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%'}],650,140)
     return
   }
   qa('#proof [data-rise],#proof .proofGrid .proofSample').forEach((el,i)=>{
     const lift=proofIndex===2?7:proofIndex===4?12:18
     motion(el,[{opacity:0,translate:'0 '+lift+'px'},{opacity:1,translate:'0 0'}],480,el.matches('dd,dt')?[...el.parentElement.parentElement.children].indexOf(el.parentElement)*80:Math.min(360,i*(proofIndex===4?35:95)))
   })
 }
 function trackTrust(){
   const b=proofInner.getBoundingClientRect(),intersect=b.bottom>0&&b.top<innerHeight
   if(!intersect){proofReady=false;stopProofClip()}
   if(!proofReady&&b.top<innerHeight*.84&&b.bottom>innerHeight*.08)revealProof()
   if(!reviewProof)return
   const next=!!following||b.top<innerHeight*.69&&b.bottom>innerHeight*.25
   if(proofOn!==next){
     proofOn=next
     if(next)proofPicker.show()
     else proofPicker.picker.hidden=true
   }
 }
 function saveProof(){
   const link=new URL(location.href)
   link.searchParams.set('proof',proofIndex+1);link.searchParams.delete('follow')
   if(isolated)link.searchParams.delete('view')
   else link.searchParams.set('view','page')
   link.hash='proof'
   try{history.replaceState(history.state,'',link)}catch{}
 }
 function proofContext(){
   proofRoot.classList.toggle('focusProof',isolated)
   const label=isolated?'In page':'Isolate'
   const svg=isolated?'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M5 9h14M5 15h14"/>':'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/>'
   contextSwitch.innerHTML=lineIcon(svg)+'<span>'+label+'</span>'
   contextSwitch.setAttribute('aria-label',isolated?'View in page':'Isolate section')
   contextSwitch.title=isolated?'Show the actual spacing between sections':'Show this section alone'
 }
 // This control is only in the review bar. Normal scrolling never starts a tour.
 let following=0,followBtn,backToProof,followingComplete=false
 function endFollow(done=false){
   cancelAnimationFrame(following)
   following=0
   if(!followBtn)return
   followingComplete=done
   followBtn.setAttribute('aria-pressed','false')
   followBtn.setAttribute('aria-label','Watch the 2mv tour')
   followBtn.innerHTML=play+'<span>Follow</span>'
   backToProof.hidden=!done
   dirty=true
 }
 function followDuck(){
   if(following)return endFollow()
   stopGuide()
   stopProofClip()
   endFollow()
   tourFromProof=false
   const begin=performance.now()
   proofReady=false
   if(followBtn){
     followBtn.setAttribute('aria-label','Stop the 2mv tour')
     followBtn.innerHTML=pauseGlyph+'<span>Stop</span>'
     followBtn.setAttribute('aria-pressed','true')
   }
   const span=(ms,start,len)=>reduce.matches?+(ms>start+len*.45):ease(clamp((ms-start)/len))
   function frame(ts){
     const dt=ts-begin
     const a=proofPeak(),b=brief.offsetTop
     const sy=a*span(dt,850,2150)+(b-a)*span(dt,4860,2200)+(teamTop-b)*span(dt,9840,1950)
     scrollTo({top:sy,behavior:'instant'})
     if(dt>=11790){
       endFollow()
       const url=new URL(location.href)
       url.searchParams.delete('follow');url.hash='team'
       try{history.replaceState(history.state,'',url)}catch{}
       tourFromProof=!!followBtn
       startIntro()
       return
     }
     following=requestAnimationFrame(frame)
   }
   following=requestAnimationFrame(frame)
 }
 function attachFollow(bar){
   if(bar){
     bar.insertAdjacentHTML('beforeend','<button class="followHandoff" title="Watch 2mv take a product from brief to brainstorm"></button>')
     backToProof=document.createElement('button')
     backToProof.className='backToProof'
     backToProof.innerHTML=arrow+' Back to proof'
     root.appendChild(backToProof)
     followBtn=$('.followHandoff',bar)
     endFollow()
     listen(backToProof,'click',()=>{endFollow();centerProof();saveProof()})
     listen(followBtn,'click',followDuck)
   }
   const interrupt=()=>{if(following||followingComplete)endFollow()}
   listen(window,'wheel',interrupt,{passive:true})
   listen(window,'touchmove',interrupt,{passive:true})
   listen(document,'pointerdown',e=>{if(!bar?.contains(e.target)&&!backToProof?.contains(e.target))interrupt()},{capture:true})
   listen(document,'visibilitychange',interrupt)
   listen(window,'keydown',e=>{if(['PageDown','PageUp','Home','End','Escape','ArrowDown','ArrowUp'].includes(e.key))interrupt()})
   if(reviewQuery.get('follow')==='1'&&!reduce.matches)requestAnimationFrame(followDuck)
 }

 if(!reviewProof&&reviewQuery.get('follow')==='1')attachFollow()
 if(reviewProof){
   const labels=['Type','Inline','Strip','Editorial','Social']
   proofPicker=makePicker(labels,proofIndex,i=>{
     endFollow();stopProofClip()
     if(i!==proofIndex){
       proofIndex=i
       proofRoot.dataset.trust=trustStyles[i]
       proofInner.innerHTML=proofContent(i)
       saveProof()
     }
     centerProof()
     revealProof()
   })
   const bar=proofPicker.picker
   bar.classList.add('proofPicker')
   bar.setAttribute('aria-label','Trust section designs')
   $$('.proto-picker-item:not(.proto-picker-replay)',bar).forEach((btn,i)=>{
     btn.title=(i+1)+' · '+['Typography','Inline media','Social proof','Editorial','Native social UI'][i]
     btn.setAttribute('aria-keyshortcuts',String(i+1))
   })
   $('.proto-picker-replay',bar).innerHTML=replayIcon
   bar.insertAdjacentHTML('beforeend','<span class="proto-picker-divider" aria-hidden="true"></span><button class="proofContext" type="button"></button>')
   contextSwitch=$('.proofContext',bar)
   proofContext();attachFollow(bar)
   listen(contextSwitch,'click',()=>{
     endFollow();isolated=!isolated
     proofContext();centerProof();saveProof();proofPicker.show()
   })
   listen(document,'keydown',e=>{
     if(!proofOn||box.open||session?.open||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable],.reelWall'))return
     if(!/^(ArrowLeft|ArrowRight|[1-5rR])$/.test(e.key))return
     e.preventDefault();proofPicker.key(e.key)
   })
   document.fonts.ready.then(()=>{if(proofOn)proofPicker.show()})
   listen(window,'resize',()=>{if(proofOn&&isolated&&!following&&location.hash==='#proof')requestAnimationFrame(centerProof)})
 }


 setRoom(0)
 loop(performance.now())
 return ()=>{clipCut?.pause();setScanPlayback(false);active.disconnect();ac.abort();cancelAnimationFrame(id)}
}

const closeIcon='<button class="close" aria-label="Close" data-close><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18 18 6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/></svg></button>'
let dispose=()=>{}
box.addEventListener('click',e=>{if(e.target.closest('[data-close]')||e.target===box&&!(e.clientX>box.getBoundingClientRect().left&&e.clientX<box.getBoundingClientRect().right&&e.clientY>box.getBoundingClientRect().top&&e.clientY<box.getBoundingClientRect().bottom))box.close()})
box.addEventListener('close',()=>{dispose();box.innerHTML='';})
function openView(name,html){
  dispose();dispose=()=>{};box.className=name;box.innerHTML=html
  const heading=box.classList.contains('studioSheet')&&$('h3',box)
  box.setAttribute('aria-label',heading?.textContent||'Interactive example')
  if(!box.open)box.showModal()
  else if(heading)$('.close',box).focus({preventScroll:true})
  box.scrollTop=0
}
function composePlan(frame){
 const face=document.createElement('canvas')
 face.width=face.height=500
 const g=face.getContext('2d');g.fillStyle='#dff4f6';g.fillRect(0,0,500,500)
 g.drawImage($('.leader .subject'),0,0,500,500)
 /* react: the film and the four stills go to the canvas demo as data, as before */
 const plan={kind:'2mv-demo-plan',story:variant,product:'rubber duck',title,description:offer()[1],shots:offer()[3],image:face.toDataURL(),notes:shots.map(x=>x[2])}
 Promise.all([asBlob(srcMovie),...[variant?files.alt:files.first,files.f1,files.f2,files.f3].map(asData)]).then(([movieFile,...stills])=>frame.contentWindow.postMessage({...plan,movie:URL.createObjectURL(movieFile),movieFile,stills},'*'))
}
let session
function openCanvas(show,ref=null){
 if(box.open)box.close()
 if(!session){
   session=document.createElement('dialog')
   session.className='workspace'
   session.setAttribute('aria-label','2mv Canvas demo')
   session.innerHTML='<div class="workbar"><button class="return">'+chevron+' back to studio</button><span>2mv canvas · demo</span><button class="sendPlan" disabled></button></div><iframe title="Try 2mv Canvas" sandbox="allow-scripts allow-modals allow-downloads"></iframe>'
   document.body.append(session)
   $('.return',session).onclick=()=>session.close()
   const frame=$('iframe',session),send=$('.sendPlan',session)
   const resizeCanvas=()=>{if(frame.clientWidth&&session.open)frame.contentWindow.postMessage({kind:'2mv-viewport',width:frame.clientWidth,height:frame.clientHeight},'*')}
   new ResizeObserver(resizeCanvas).observe(frame)
   const loaded=()=>{send.disabled=false;resizeCanvas();frame.contentWindow.postMessage({kind:'2mv-theme',day:isDay()},'*');if(session.canPlay&&session.filled!==variant){composePlan(frame);session.filled=variant}if(session.ref)frame.contentWindow.postMessage(session.ref,"*")}
   send.onclick=()=>{if(session.canPlay)movie(0);else if(session.ref?.fromLibrary){session.close();document.dispatchEvent(new Event('2mv-library'))}else{session.close();$(session.ref?.kind==='2mv-reference'?'#examples':'#brief').scrollIntoView()}}
   workspace().then(source=>{frame.onload=loaded;frame.srcdoc=source}) /* react: the canvas demo is a file (public/workspace.html), fetched when first opened */
 }
 session.canPlay=!!show;session.ref=ref
 const send=$('.sendPlan',session)
 send.textContent=show?'play final cut':ref?.kind==='2mv-reference'?'more templates':'see 2mv at work'
 session.showModal()
 if(ref&&!send.disabled)$('iframe',session).contentWindow.postMessage(ref,'*')
 if(show&&!send.disabled){composePlan($('iframe',session));session.filled=variant}
}

function movie(shot){
 $('.rush').pause()
 openView('cinema',closeIcon+cut('finalFilm')+'<aside><h3>'+title+'.</h3><div class="chapters">'+shots.map((s,i)=>'<button><time>0:0'+i*2+'</time>'+s[1]+'</button>').join('')+'</div><div class="filmActions">'+cta()+'<a download="2mv-Vacation-'+(variant?'B':'A')+'.mp4" href="'+srcMovie+'" aria-label="Download video" title="Download video"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/></svg></a></div></aside>')
 const v=$('.finalFilm',box),steps=$$('.chapters button',box)
 v.controls=true
 function seek(n){v.currentTime=n*2;v.play().catch(()=>{})}
 steps.forEach((b,i)=>b.onclick=()=>seek(i))
 v.ontimeupdate=()=>steps.forEach((b,i)=>b.setAttribute('aria-pressed',i===Math.min(3,Math.floor(v.currentTime/2))))
 const go=$('[data-start]',box)
 if(session?.open){go.firstChild.textContent='back to canvas';go.onclick=()=>box.close()}else go.onclick=()=>openCanvas(true)
 dispose=()=>{v.pause();v.ontimeupdate=null;v.removeAttribute("src");v.load()}
 seek(shot)
}
history.scrollRestoration='manual'


/* react: the page is already drawn by React; start on it, and hand back what the components ask for (src/engine/handle.ts) */
const stop=install($('.site'))
return {stop,openCanvas}
}
