/* =====================================================================
   Ridepulse - script.js
   Part 1: app state, screens, buttons and click/tap interactions
   Part 2: voice recognition (Web Speech API) + spoken replies
   Works with index.html (HTML + CSS). No libraries needed.
   Voice works in Chrome / Edge / Android Chrome / Safari 14.1+ (needs HTTPS or localhost).
   ===================================================================== */

/* ---------- PART 1: APP, BUTTONS AND INTERACTIONS ---------- */
var role='customer',tab='home',filter='All',sel=null,online=false,driverEv=null,toast='',tick=0;
var events=[
{id:1,t:'Technova night 2026',type:'College',place:'GITAM campus, Visakhapatnam',s:'6:00 PM',e:'11:30 PM',need:40,have:12,v:1},
{id:2,t:'Reddy–Lakshmi wedding reception',type:'Family',place:'Sri Venkateswara Banquet Hall',s:'7:00 PM',e:'12:00 AM',need:25,have:6,v:1},
{id:3,t:'Annual day: Sunrise School',type:'School',place:'Sunrise School auditorium',s:'4:00 PM',e:'8:00 PM',need:15,have:9,v:1},
{id:4,t:'Grama Jatara festival',type:'Village',place:'Rasapudipalem village ground',s:'5:00 PM',e:'1:00 AM',need:30,have:3,v:1},
{id:5,t:'Company townhall and dinner',type:'Official',place:'Hotel Gateway Convention',s:'6:30 PM',e:'10:30 PM',need:10,have:10,v:1}];
var types=['All','College','Family','School','Village','Official'];
var proofs={poster:0,invite:0,sign:0};
function $(i){return document.getElementById(i)}
function gap(e){return Math.max(e.need-e.have,0)}
function level(e){var g=gap(e)/e.need;return g>.5?['High demand','var(--red)']:g>.2?['Medium','var(--amber)']:['Covered','var(--pulse)']}
function card(e){var l=level(e);
return '<button class="ev" data-ev="'+e.id+'"><div class="row"><div><h3>'+e.t+'</h3><div class="meta">'+e.place+'</div></div><span class="tag '+(e.v?'ok':'pend')+'">'+(e.v?'Verified':'Pending')+'</span></div>'+
'<div class="meta" style="margin-top:8px">'+e.s+' to '+e.e+' &nbsp;·&nbsp; <span style="color:'+l[1]+';font-weight:600">'+l[0]+'</span></div>'+
'<div class="bar"><i style="width:'+Math.min(e.have/e.need*100,100)+'%;background:var(--pulse)"></i></div>'+
'<div class="legend"><span>'+e.have+' drivers available</span><span>'+e.need+' taxis needed</span></div></button>'}
function radar(e){var n=Math.min(e.have,14),d='',i;
for(i=0;i<n;i++){var a=(i*2.399+tick*.015*(i%2?1:-1)),r=.2+((i*37)%70)/100,x=150+Math.cos(a)*r*125,y=150+Math.sin(a)*r*125;
d+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="6" fill="var(--amber)" stroke="var(--card)" stroke-width="2"/>'}
return '<svg class="radar" viewBox="0 0 300 300" width="100%" role="img" aria-label="Drivers within 1 km of the venue"><circle cx="150" cy="150" r="125" fill="none" stroke="var(--pulse)" stroke-dasharray="4 4"/><circle cx="150" cy="150" r="62" fill="none" stroke="var(--line)"/>'+
'<circle cx="150" cy="150" r="16" fill="var(--pulse)" opacity=".25"><animate attributeName="r" values="10;60" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".4;0" dur="2.4s" repeatCount="indefinite"/></circle>'+
'<circle cx="150" cy="150" r="9" fill="var(--pulse)"/><text x="150" y="285" text-anchor="middle" font-size="11" fill="var(--mut)">1 km radius around venue</text>'+d+'</svg>'}
function home(){var list=events.filter(function(e){return filter=='All'||e.type==filter});
var h=role=='driver'?'Where taxis are needed':'Events happening near you';
var s=role=='driver'?'Head to the highest-demand venue and be there when it ends.':'See the crowd, the end time and how many drivers are waiting.';
return '<h1>'+h+'</h1><p class="sub">'+s+'</p><div class="chips">'+types.map(function(t){return '<button class="chip'+(t==filter?' on':'')+'" data-f="'+t+'">'+t+'</button>'}).join('')+'</div>'+(list.length?list.map(card).join(''):'<p class="sub">No events in this category yet. Add one from the Add event tab.</p>')}
function detail(){var e=events.filter(function(x){return x.id==sel})[0],l=level(e);
var h='<button class="back" data-back="1">Back to events</button><h1>'+e.t+'</h1><p class="sub">'+e.place+' · '+e.s+' to '+e.e+'</p>'+radar(e)+
'<div class="stats"><div class="stat"><b>'+e.need+'</b><span>taxis needed</span></div><div class="stat"><b>'+e.have+'</b><span>drivers nearby</span></div><div class="stat"><b style="color:'+l[1]+'">'+gap(e)+'</b><span>still short</span></div></div>';
if(role=='customer'){h+='<div class="note">Ridepulse does not book rides. It shows how many drivers are waiting near the venue so you know your odds. Book in your usual app.</div><div class="apps"><button class="btn alt" data-app="Uber">Open Uber</button><button class="btn alt" data-app="Rapido">Open Rapido</button><button class="btn alt" data-app="Ola">Open Ola</button></div><button class="btn" data-remind="1">Remind me 15 min before it ends</button>'}
else{h+='<div class="note">Event ends at '+e.e+'. Drivers who arrive 20 minutes early get the first pick of riders.</div><button class="btn" data-go="'+e.id+'">'+(driverEv==e.id?'You are listed here':'I am heading here')+'</button>'}
return h}
function driver(){var e=events.filter(function(x){return x.id==driverEv})[0];
return '<h1>Driver status</h1><p class="sub">Tell riders you are nearby. Your location is shared only while this is on.</p><div class="sw"><div><b>'+(online?'Available near events':'Offline')+'</b><div class="meta">Visible within 1 km of a venue</div></div><button class="tg'+(online?' on':'')+'" data-tg="1" aria-label="Toggle availability" aria-pressed="'+online+'"></button></div>'+
(online?(e?'<div class="note">Listed at: <b>'+e.t+'</b></div>':'<div class="note">Pick an event from Home and tap "I am heading here".</div>'):'')+
'<div class="stats"><div class="stat"><b>'+events.reduce(function(a,e){return a+gap(e)},0)+'</b><span>open slots today</span></div><div class="stat"><b>4</b><span>events live</span></div><div class="stat"><b>1 km</b><span>pickup zone</span></div></div>'}
function add(){var ok=proofs.poster||proofs.invite||proofs.sign;
function pf(k,l){return '<label class="proof'+(proofs[k]?' done':'')+'"><input type="file" data-pf="'+k+'" accept="image/*,.pdf">'+l+'<span class="s">'+(proofs[k]?'Added':'Upload')+'</span></label>'}
return '<h1>Add an event</h1><p class="sub">Drivers see it after we verify your proof.</p><label>Event name</label><input id="n" placeholder="e.g. Annual college fest">'+
'<label>Type</label><select id="ty">'+types.slice(1).map(function(t){return '<option>'+t+'</option>'}).join('')+'<option>Other</option></select><label>Venue</label><input id="pl" placeholder="Hall, village or campus">'+
'<div class="two"><div><label>Starts</label><input id="s" type="time" value="18:00"></div><div><label>Ends</label><input id="e" type="time" value="23:00"></div></div>'+
'<label>Expected guests</label><input id="g" type="number" value="200" min="1">'+
'<label>Proof of event (at least one)</label>'+pf('poster','Event poster')+pf('invite','Invitation card')+pf('sign','Signed letter with stamp')+
'<button class="btn" data-sub="1"'+(ok?'':' style="opacity:.5"')+'>Submit for verification</button>'}
function fmt(t){var p=t.split(':'),h=+p[0],a=h>=12?'PM':'AM';h=h%12||12;return h+':'+p[1]+' '+a}
function render(){var c=$('app'),b='';
b+='<header><div class="logo"><span class="dot"></span>Ridepulse</div><div class="role"><button data-r="customer" class="'+(role=='customer'?'on':'')+'">Rider</button><button data-r="driver" class="'+(role=='driver'?'on':'')+'">Driver</button></div></header>';
if(sel&&tab=='home')b+=detail();else if(tab=='home')b+=home();else if(tab=='me')b+=role=='driver'?driver():'<h1>Your alerts</h1><p class="sub">Reminders you set for event end times show up here.</p><div class="note">No reminders yet. Open an event and tap Remind me.</div>';else b+=add();
if(toast)b+='<div class="toast" role="status">'+toast+'</div>';
c.innerHTML=b;
var ic={home:'<path d="M3 11l9-8 9 8v9H3z" fill="none" stroke="currentColor" stroke-width="2"/>',add:'<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2"/>',me:'<circle cx="12" cy="9" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c1-5 15-5 16 0" fill="none" stroke="currentColor" stroke-width="2"/>'};
var lb={home:'Events',add:'Add event',me:role=='driver'?'My status':'Alerts'};
$('nav').innerHTML=['home','add','me'].map(function(k){return '<button data-t="'+k+'" class="'+(tab==k?'on':'')+'"><svg width="22" height="22" viewBox="0 0 24 24">'+ic[k]+'</svg>'+lb[k]+'</button>'}).join('')}
function say(m){toast=m;render();setTimeout(function(){toast='';render()},2200)}
document.addEventListener('click',function(ev){var t=ev.target.closest('[data-ev],[data-f],[data-r],[data-t],[data-back],[data-app],[data-remind],[data-go],[data-tg],[data-sub]');if(!t)return;var d=t.dataset;
if(d.ev){sel=+d.ev;tab='home'}else if(d.f)filter=d.f;else if(d.r){role=d.r;sel=null}else if(d.t){tab=d.t;sel=null}else if(d.back)sel=null;
else if(d.app)return say('Opening '+d.app+'. Check the pickup zone near the venue gate.');
else if(d.remind)return say('Reminder set. We will nudge you before it ends.');
else if(d.go){driverEv=+d.go;online=true;return say('You are now listed at this event.')}
else if(d.tg){online=!online;if(!online)driverEv=null}
else if(d.sub){if(!(proofs.poster||proofs.invite||proofs.sign))return say('Add at least one proof to continue.');
var n=$('n').value.trim()||'Untitled event',pl=$('pl').value.trim()||'Venue to be confirmed';
events.unshift({id:Date.now(),t:n,type:$('ty').value,place:pl,s:fmt($('s').value),e:fmt($('e').value),need:Math.max(2,Math.round($('g').value/6)),have:0,v:0});
proofs={poster:0,invite:0,sign:0};tab='home';filter='All';return say('Submitted. It will show as Pending until verified.')}
render()});
document.addEventListener('change',function(ev){var k=ev.target.dataset.pf;
if(k&&ev.target.files.length){proofs[k]=1;
var ids=['n','ty','pl','s','e','g'],keep={};ids.forEach(function(i){if($(i))keep[i]=$(i).value});
render(); /* render() rebuilds the form, so restore what the user already typed */
ids.forEach(function(i){if($(i)&&keep[i]!==undefined)$(i).value=keep[i]})}});
setInterval(function(){tick++;if(sel&&tab=='home'){var s=document.querySelector('.radar');if(s)s.outerHTML=radar(events.filter(function(x){return x.id==sel})[0])}},120);
render();


/* ---------- PART 2: VOICE RECOGNITION ---------- */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,recog=null,listening=false,speakReplies=true;

/* Inject the mic button + transcript bubble (outside #app so render() never wipes them) */
(function(){
var css=document.createElement('style');
css.textContent='.mic{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));width:56px;height:56px;border-radius:50%;border:0;background:var(--ink);color:var(--bg);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.25);z-index:20}'+
'.mic.on{background:var(--red);color:#fff;animation:p 1.2s infinite}'+
'.mic:focus-visible{outline:2px solid var(--pulse);outline-offset:3px}'+
'.say{position:fixed;left:16px;right:84px;bottom:calc(92px + env(safe-area-inset-bottom,0px));max-width:340px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:10px 12px;font-size:14px;z-index:20;display:none}'+
'.say small{display:block;color:var(--mut);font-size:12px;margin-bottom:2px}'+
'.help{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:30;display:none;align-items:flex-end;justify-content:center}'+
'.help div{background:var(--card);color:var(--ink);width:100%;max-width:440px;border-radius:18px 18px 0 0;padding:18px 18px 28px;font-size:14px}'+
'.help h3{margin:0 0 8px;font-size:18px}.help li{margin:4px 0}.help button{margin-top:10px}';
document.head.appendChild(css);
var mic=document.createElement('button');
mic.className='mic';mic.id='mic';mic.setAttribute('aria-label','Voice command');
mic.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
var bub=document.createElement('div');bub.className='say';bub.id='bubble';bub.setAttribute('aria-live','polite');
var help=document.createElement('div');help.className='help';help.id='help';
help.innerHTML='<div><h3>Voice commands</h3><ul><li>"Show college events" / "show all"</li><li>"Which event needs the most taxis?"</li><li>"Open Technova" (any part of the event name)</li><li>"Go back", "Add event", "My status"</li><li>"I am a driver" / "I am a rider"</li><li>"Go online" / "Go offline"</li><li>"I am heading here", "Remind me"</li><li>On Add event: "event name Fresher party", "venue main hall", "guests 300", "submit"</li><li>"Mute" / "Unmute" voice replies</li></ul><button class="btn" id="closeHelp">Got it</button></div>';
document.body.appendChild(mic);document.body.appendChild(bub);document.body.appendChild(help);
mic.addEventListener('click',function(){listening?stopListen():startListen()});
mic.addEventListener('contextmenu',function(e){e.preventDefault();help.style.display='flex'});
help.addEventListener('click',function(e){if(e.target===help||e.target.id==='closeHelp')help.style.display='none'});
})();

function showBubble(label,text){var b=$('bubble');b.innerHTML='<small>'+label+'</small>'+text;b.style.display='block';
clearTimeout(showBubble.t);showBubble.t=setTimeout(function(){b.style.display='none'},5000)}

/* Text-to-speech reply */
function speak(t){showBubble('Ridepulse',t);
if(!speakReplies||!('speechSynthesis' in window))return;
speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='en-IN';u.rate=1;speechSynthesis.speak(u)}

function startListen(){
if(!SR){speak('Voice is not supported in this browser. Please use Chrome or Edge.');return}
recog=new SR();recog.lang='en-IN';recog.interimResults=true;recog.continuous=false;recog.maxAlternatives=1;
recog.onstart=function(){listening=true;$('mic').classList.add('on');showBubble('Listening','Say a command...')};
recog.onresult=function(e){var r=e.results[e.results.length-1],t=r[0].transcript;
showBubble(r.isFinal?'You said':'Hearing',t);if(r.isFinal)handleVoice(t)};
recog.onerror=function(e){var m={'not-allowed':'Microphone permission is blocked. Allow it in the browser settings.','no-speech':'I did not hear anything. Tap the mic and try again.','network':'Voice needs an internet connection.'};
speak(m[e.error]||'Voice error: '+e.error)};
recog.onend=function(){listening=false;$('mic').classList.remove('on')};
try{recog.start()}catch(err){}}
function stopListen(){if(recog)recog.stop()}

/* Helpers for commands */
function words(s){return s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(w){return w.length>2})}
function findEvent(q){var qw=words(q),best=null,score=0;
events.forEach(function(e){var ew=words(e.t+' '+e.place),sc=qw.filter(function(w){return ew.indexOf(w)>-1}).length;if(sc>score){score=sc;best=e}});return best}
function neediest(){return events.slice().sort(function(a,b){return gap(b)-gap(a)})[0]}
function press(sel){var el=document.querySelector(sel);if(el){el.click();return true}return false}
function setField(id,v){if($(id)){$(id).value=v;return true}return false}
function after(q,key){var i=q.indexOf(key);return i<0?'':q.slice(i+key.length).replace(/^\s*(is|to|as|at)?\s*/,'').trim()}
function cap(s){return s.replace(/\b\w/g,function(c){return c.toUpperCase()})}

/* Turn spoken text into an app action */
function handleVoice(raw){var q=raw.toLowerCase().replace(/[.,!?]/g,'').trim();

/* voice settings and help */
if(/^(mute|be quiet|stop talking)/.test(q)){speakReplies=false;speechSynthesis&&speechSynthesis.cancel();return showBubble('Ridepulse','Voice replies muted')}
if(/^unmute|speak again/.test(q)){speakReplies=true;return speak('Voice replies on')}
if(/help|what can i say|commands/.test(q)){$('help').style.display='flex';return}

/* role switch */
if(/(i am|i'm|switch to|im) (a )?(driver)|driver mode/.test(q)){role='driver';sel=null;tab='home';render();return speak('Driver mode. Showing where taxis are needed.')}
if(/(i am|i'm|switch to|im) (a )?(rider|customer|passenger)|rider mode/.test(q)){role='customer';sel=null;tab='home';render();return speak('Rider mode.')}

/* navigation */
if(/go back|back to events|close/.test(q)){sel=null;render();return speak('Back to events.')}
if(/add (an )?event|new event|create event/.test(q)){tab='add';sel=null;render();return speak('Add event. Say event name, venue and guests, then submit.')}
if(/my status|driver status|alerts|my alerts/.test(q)){tab='me';sel=null;render();return speak(role=='driver'?'Your driver status.':'Your alerts.')}
if(/^(home|events|show events)$/.test(q)){tab='home';sel=null;render();return speak('Showing events.')}

/* filters */
var cat=types.filter(function(t){return t!='All'&&q.indexOf(t.toLowerCase())>-1})[0];
if(/show|filter|only/.test(q)&&(cat||/all/.test(q))&&!/open/.test(q)){filter=cat||'All';tab='home';sel=null;render();
var n=events.filter(function(e){return filter=='All'||e.type==filter}).length;return speak(n+' '+(filter=='All'?'':filter+' ')+'events found.')}

/* demand questions */
if(/(most|highest|biggest|where).*(taxi|taxis|demand|need|drivers)|need.*most/.test(q)){var e=neediest();sel=e.id;tab='home';render();
return speak(e.t+' needs the most taxis. '+gap(e)+' more are needed. It ends at '+e.e+'.')}
if(/how many (drivers|taxis)/.test(q)){var ev=sel?events.filter(function(x){return x.id==sel})[0]:null;
return speak(ev?ev.have+' drivers are nearby, '+gap(ev)+' still needed.':'Open an event first, then ask again.')}
if(/(when|what time).*(end|over|finish)/.test(q)&&sel){var c=events.filter(function(x){return x.id==sel})[0];return speak(c.t+' ends at '+c.e+'.')}

/* event actions */
if(/heading here|i am going|going there|list me/.test(q)){if(press('[data-go]'))return speak('Done. You are listed at this event.');return speak('Open an event first.')}
if(/remind/.test(q)){if(press('[data-remind]'))return;return speak('Open an event first.')}
if(/(open|book|launch)\s+(uber|rapido|ola)/.test(q)){var a=q.match(/uber|rapido|ola/)[0];if(press('[data-app="'+cap(a)+'"]'))return;return speak('Open an event first.')}
if(/go online|i am available|available now/.test(q)){role='driver';tab='me';online=true;render();return speak('You are now available near events.')}
if(/go offline|i am off|stop sharing/.test(q)){online=false;driverEv=null;render();return speak('You are offline.')}

/* add-event form filling */
if(tab=='add'){
if(/event name/.test(q)){var nm=cap(after(q,'event name'));if(nm&&setField('n',nm))return speak('Event name set to '+nm);}
if(/venue|place|location/.test(q)){var vn=cap(after(q,q.match(/venue|place|location/)[0]));if(vn&&setField('pl',vn))return speak('Venue set to '+vn);}
if(/guests|people|crowd/.test(q)){var g=(q.match(/\d+/)||[])[0];if(g&&setField('g',g))return speak(g+' guests.')}
var ty=types.filter(function(t){return t!='All'&&q.indexOf(t.toLowerCase())>-1})[0];
if(/type|category/.test(q)&&ty&&setField('ty',ty))return speak('Type set to '+ty);
if(/submit|send|done/.test(q)){if(!(proofs.poster||proofs.invite||proofs.sign))return speak('Please upload at least one proof first. I cannot upload files by voice.');press('[data-sub]');return speak('Submitted for verification.')}}

/* open an event by name (fallback) */
var found=findEvent(q);
if(found&&/open|show|details|about|take me|go to/.test(q)){sel=found.id;tab='home';render();var l=level(found);
return speak(found.t+', '+found.s+' to '+found.e+'. '+found.have+' drivers nearby, '+found.need+' needed. '+l[0]+'.')}

speak('Sorry, I did not get that. Say help to see what you can ask.')}

/* ---------- EXTRA INTERACTIONS ---------- */
/* Esc closes help or goes back; "m" key toggles the mic (when not typing in a field) */
document.addEventListener('keydown',function(e){
var typing=/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
if(e.key==='Escape'){if($('help').style.display==='flex')$('help').style.display='none';else if(sel){sel=null;render()}}
if((e.key==='m'||e.key==='M')&&!typing&&!e.ctrlKey&&!e.metaKey){listening?stopListen():startListen()}});
