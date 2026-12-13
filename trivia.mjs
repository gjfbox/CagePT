const bank=[
["Which film does NOT star Nicolas Cage?",["The Rock","Face/Off","Speed","Con Air"],2],
["What is Cage's birth surname?",["Coppola","Cage","De Palma","Scorsese"],0],
["In National Treasure, what document does Ben Gates plan to steal?",["The Constitution","The Declaration of Independence","The Bill of Rights","The Magna Carta"],1],
["What is Johnny Blaze's profession in Ghost Rider?",["Detective","Mechanic","Pilot","Stunt motorcyclist"],3],
["For which film did Cage win Best Actor at the Oscars?",["Adaptation","Leaving Las Vegas","Moonstruck","Wild at Heart"],1],
["Who co-stars with Cage in Face/Off?",["John Travolta","Bruce Willis","Keanu Reeves","Tom Cruise"],0],
["Which animated film features Cage as Spider-Man Noir?",["The Incredibles","Big Hero 6","Spider-Man: Into the Spider-Verse","Megamind"],2],
["In Con Air, what is Cameron Poe traveling aboard?",["Submarine","Prison transport plane","Freight train","Cruise ship"],1],
["Which director is Cage's uncle?",["Martin Scorsese","Brian De Palma","George Lucas","Francis Ford Coppola"],3],
["Where is the hostage crisis in The Rock?",["Alcatraz","San Quentin","Fort Knox","Area 51"],0],
["Which film features Cage playing twins Charlie and Donald Kaufman?",["Matchstick Men","Adaptation","Snake Eyes","The Family Man"],1],
["What animal is stolen from Cage's character in Pig?",["Dog","Horse","Truffle pig","Falcon"],2],
["Who does Cage play in The Unbearable Weight of Massive Talent?",["A fictionalized version of himself","A retired astronaut","A film critic","A stunt double"],0],
["Which film pairs Cage with Cher?",["Honeymoon in Vegas","Moonstruck","City of Angels","It Could Happen to You"],1],
["In Raising Arizona, what do the central couple kidnap?",["A dog","A millionaire","A baby","A racehorse"],2],
["Who does Cage portray in Renfield?",["Van Helsing","The Wolf Man","Renfield","Dracula"],3],
["In Gone in 60 Seconds, what does Cage's character steal?",["Cars","Paintings","Diamonds","Computers"],0],
["Which movie features Cage as a weather presenter?",["The Weather Man","The Perfect Storm","Twister","The Day After Tomorrow"],0]
];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const chat=document.querySelector(".chat"),panel=document.createElement("section");panel.className="chat";panel.innerHTML='<div class="panel-head"><h1>Cage<span>PT</span> Pro Max</h1><button id="chat-toggle" type="button">Classic CagePT</button></div><div id="trivia-body" style="padding:1.2rem"><p class="hint">THE CAGE KNOWLEDGE CHAMPIONSHIP</p><div id="game"></div><label class="hint"><input id="trivia-sound" type="checkbox" checked> Cage reaction sounds</label></div>';
chat.before(panel);chat.hidden=true;
const game=panel.querySelector("#game"),toggle=panel.querySelector("#chat-toggle"),audio=new Audio();audio.preload="none";
toggle.onclick=()=>{chat.hidden=!chat.hidden;panel.querySelector("#trivia-body").hidden=!chat.hidden;toggle.textContent=chat.hidden?"Classic CagePT":"Back to trivia";audio.pause();if(chat.hidden){for(const a of chat.querySelectorAll("audio"))a.pause();for(const f of chat.querySelectorAll("iframe"))f.replaceWith(f.replayButton||document.createTextNode("Clip stopped"));window.speechSynthesis?.cancel();}};
panel.querySelector("#trivia-sound").onchange=e=>{if(!e.target.checked)audio.pause();};
let round=[],index=0,score=0,locked=false;
function reaction(right){if(!panel.querySelector("#trivia-sound").checked)return;audio.pause();audio.src="https://www.myinstants.com/media/sounds/"+(right?"cage-laugh.mp3":"not-the-bees.mp3");audio.play().catch(()=>{});}
function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;return b;}
function heading(s){const h=document.createElement("h2");h.textContent=s;return h;}
function line(s){const p=document.createElement("p");p.textContent=s;return p;}
function start(){audio.pause();round=shuffle(bank).slice(0,10);index=score=0;show();}
function show(){locked=false;game.replaceChildren();if(index===round.length){game.append(heading(score+"/10 — "+(score===10?"National Treasure":score>=7?"Certified Cageologist":score>=4?"Cage Curious":"Not the Bees")),line("Your Cage IQ has been calculated by absolutely no artificial intelligence."),button("Play again",start));return;}
const [question,options,correct]=round[index];const status=line("Question "+(index+1)+" of "+round.length+" · Score "+score);status.className="hint";const progress=document.createElement("progress");progress.max=round.length;progress.value=index;progress.style.width="100%";progress.setAttribute("aria-label","Round progress");const answers=document.createElement("div");answers.style.cssText="display:grid;gap:.6rem;margin:1rem 0";const feedback=line("");feedback.setAttribute("role","status");game.append(status,progress,heading(question),answers,feedback);
for(const n of shuffle([0,1,2,3])){const b=button(options[n],()=>{if(locked)return;locked=true;const right=n===correct;if(right)score++;for(const el of answers.children){el.disabled=true;if(el.dataset.answer===String(correct)){el.style.background="#d7efdc";el.style.opacity="1";}}if(!right){b.style.background="#f8d9d9";b.style.opacity="1";}status.textContent="Question "+(index+1)+" of "+round.length+" · Score "+score;feedback.textContent=right?"Correct. The Cage approves.":"Not the bees! Correct answer: "+options[correct];reaction(right);const next=button(index===round.length-1?"See results":"Next question",()=>{audio.pause();index++;show();});game.append(next);next.focus();});b.dataset.answer=String(n);b.style.textAlign="left";answers.append(b);}
}
game.append(heading("How much Cage can you handle?"),line("10 randomized questions. One legendary actor. No AI required."),button("Enter the Cage",start));