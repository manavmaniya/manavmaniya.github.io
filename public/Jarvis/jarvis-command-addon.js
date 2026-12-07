/* MR.BAZZ COMMAND CENTER V3 — runs locally in the browser, no cloud AI required. */
const COMMAND_CATALOG = [
  ["YouTube & Video",["Open YouTube","Search Naruto on YouTube","Open YouTube and search Naruto episode 1","Play Naruto first episode","Search official Naruto episode 1","Search coding tutorials on YouTube","Search cricket highlights on YouTube","Search movie trailers on YouTube","Search yoga videos on YouTube","Search Gujarati songs on YouTube","Search Hindi news on YouTube","Search science documentaries on YouTube"]],
  ["Websites",["Open Google","Open Gmail","Open Google Maps","Open Wikipedia","Open GitHub","Open ChatGPT","Open Instagram","Open Facebook","Open Reddit","Open LinkedIn","Open WhatsApp Web","Open Spotify","Open Amazon","Open Flipkart","Open Netflix","Open Prime Video","Open Google Drive","Open Google Calendar","Open Google Translate","Open Stack Overflow"]],
  ["Search & Research",["Search for latest technology news","Google search JavaScript tutorials","Wikipedia Albert Einstein","Find images of space","Search videos about astronomy","Search news about India","Search recipes for pasta","Search jobs for frontend developer","Search GitHub React projects","Search Stack Overflow CSS grid","Search products wireless earbuds","Translate hello to Hindi","Translate good morning to Gujarati","Define serendipity","Search meaning of artificial intelligence"]],
  ["Maps & Places",["Map Ahmedabad","Directions from Anand to Ahmedabad","Search restaurants near me","Find hospitals near me","Find petrol pump near me","Find hotels in Mumbai","Show traffic in Delhi","Open maps"]],
  ["Productivity",["Add note buy milk","Take a note meeting tomorrow","Show my notes","Clear my notes","Add task complete portfolio","Remind me to drink water","Show my tasks","Complete task 1","Remove task 1","Clear my tasks","Set timer for 30 seconds","Set timer for 2 minutes","Set timer for 1 hour","Stop timer","Show timer","What time is it","What is today's date","What day is today"]],
  ["Math & Tools",["Calculate 245 * 18","Calculate (30 + 12) / 2","What is 85 percent of 240","Flip a coin","Roll a dice","Pick a random number 1 to 100","Generate a password","Count letters in hello world","Convert 5 kilometers to miles","Convert 100 celsius to fahrenheit","Convert 12 inches to centimeters","Convert 5 kilograms to pounds"]],
  ["Assistant",["Help","List commands","Who are you","Tell me a joke","Tell me a fact","Motivate me","Give me a quote","Say hello","Stop speaking","Voice off","Voice on","Switch to Hindi","Switch to Gujarati","Switch to English","Clear chat","Open my portfolio"]],
  ["Hindi / Gujarati",["यूट्यूब पर नारूटो सर्च करो","यूट्यूब खोलो","समय बताओ","तारीख बताओ","नोट लिखो दूध लाना है","मेरे नोट दिखाओ","दो मिनट का टाइमर लगाओ","गूगल पर क्रिकेट खोजो","યુટ્યુબ પર નારુતો શોધો","સમય બતાવો","તારીખ બતાવો","નોંધ લખો દૂધ લાવવું","મારી નોંધ બતાવો","બે મિનિટ ટાઇમર લગાવો","ગુગલ પર ક્રિકેટ શોધો"]]
];
const SAFE_SITES = {
 reddit:"https://www.reddit.com/",linkedin:"https://www.linkedin.com/",whatsapp:"https://web.whatsapp.com/",spotify:"https://open.spotify.com/",
 amazon:"https://www.amazon.in/",flipkart:"https://www.flipkart.com/",netflix:"https://www.netflix.com/",prime:"https://www.primevideo.com/",
 drive:"https://drive.google.com/",calendar:"https://calendar.google.com/",translate:"https://translate.google.com/",stackoverflow:"https://stackoverflow.com/"
};
const supportedSiteAliases = {
 reddit:/\breddit\b/i,linkedin:/\blinkedin\b/i,whatsapp:/\bwhatsapp\b/i,spotify:/\bspotify\b/i,
 amazon:/\bamazon\b/i,flipkart:/\bflipkart\b/i,netflix:/\bnetflix\b/i,prime:/\bprime video\b|\bprime\b/i,
 drive:/\bgoogle drive\b|\bdrive\b/i,calendar:/\bgoogle calendar\b|\bcalendar\b/i,
 translate:/\bgoogle translate\b|\btranslate website\b/i,stackoverflow:/\bstack ?overflow\b/i
};
const storeKeys={notes:"mrbazz-jarvis-v3-notes",tasks:"mrbazz-jarvis-v3-tasks"};
let activeTimer=null;
let activeTimerDeadline=0;
function readItems(key){try{const items=JSON.parse(localStorage.getItem(storeKeys[key])||"[]");return Array.isArray(items)?items.filter(x=>typeof x==="string").slice(-100):[];}catch{return [];}}
function writeItems(key,items){try{localStorage.setItem(storeKeys[key],JSON.stringify(items.slice(-100)));return true;}catch{reply("Browser storage is unavailable. Your information could not be saved.",false);return false;}}
function niceList(key){const items=readItems(key);reply(items.length?items.map((x,i)=>`${i+1}. ${x}`).join("\n"):`No ${key} saved yet.`,false);}
function safeOpen(url,desc){openLink(url,desc);}
function wikiSearch(q){safeOpen("https://en.wikipedia.org/w/index.php?search="+encodeURIComponent(q),"Wikipedia: "+q);}
function externalSearch(q,engine="google"){
 const prefixes={google:"https://www.google.com/search?q=",youtube:"https://www.youtube.com/results?search_query=",images:"https://www.google.com/search?tbm=isch&q=",news:"https://news.google.com/search?q=",github:"https://github.com/search?q=",stackoverflow:"https://stackoverflow.com/search?q=",amazon:"https://www.amazon.in/s?k=",flipkart:"https://www.flipkart.com/search?q=",spotify:"https://open.spotify.com/search/"};
 safeOpen((prefixes[engine]||prefixes.google)+encodeURIComponent(q),`Searching ${engine}: ${q}`);
}
function googleMaps(query,travel=false){safeOpen((travel?"https://www.google.com/maps/dir/?api=1&destination=":"https://www.google.com/maps/search/?api=1&query=")+encodeURIComponent(query),"Maps: "+query);}
function parseDuration(s){
 const numberPart="(\\d+(?:\\.\\d+)?)";
 const names=[[/\b(hours?|hrs?|hr)\b|घंट[ाे]|કલાક/i,3600],[/\b(minutes?|mins?|min)\b|मिनट|मिनिट|મિનિટ/i,60],[/\b(seconds?|secs?|sec)\b|सेकंड|સેકન્ડ/i,1]];
 for(const [re,factor] of names){const m=s.match(new RegExp(numberPart+"\\s*(?:"+re.source+")", "i"));if(m)return Number(m[1])*factor;}
 const hindi=s.match(/([०-९]+)/),guj=s.match(/([૦-૯]+)/);
 const digit=n=>Array.from(n).map(c=>c>="०"&&c<="९"?String(c.charCodeAt(0)-0x966):c>="૦"&&c<="૯"?String(c.charCodeAt(0)-0xae6):c).join("");
 if(hindi||guj){const text=digit(s);const m=text.match(/(\d+)\s*(मिनट|મિનિટ|सेकंड|સેકન્ડ|घंटा|કલાક)/);if(m)return Number(m[1])*(/मिनट|મિનિટ/.test(m[2])?60:/घंटा|કલાક/.test(m[2])?3600:1);}
 if(/दो मिनट|બે મિનિટ/i.test(s))return 120;
 return null;
}
function startCountdown(seconds){
 if(!Number.isFinite(seconds)||seconds<1||seconds>86400){reply("Timer must be between 1 second and 24 hours.",false);return;}
 if(activeTimer)clearTimeout(activeTimer);
 activeTimerDeadline=Date.now()+Math.round(seconds*1000);
 activeTimer=setTimeout(()=>{activeTimer=null;activeTimerDeadline=0;reply("⏰ Timer finished!",true);try{if("Notification" in window && Notification.permission==="granted")new Notification("JARVIS Timer finished");}catch{}},seconds*1000);
 reply(`⏱ Timer started for ${seconds>=3600?(seconds/3600)+" hour(s)":seconds>=60?(seconds/60)+" minute(s)":seconds+" second(s)"}. Keep Jarvis open for the timer to work.`,false);
}
function browserCommandsHelp(){reply("Command Library is below the chat. Tap any example to run it, or search by category. Browser Jarvis cannot control other tabs, your computer, or automatically play restricted videos.",false);document.getElementById("command-center")?.scrollIntoView({behavior:"smooth",block:"start"});}
function handleAdvanced(raw,s){
 let m;
 // Site search with chained steps. A browser can open search results but cannot click/play cross-origin content.
 const youtube=/youtube|यूट्यूब|યુટ્યુબ|યૂટ્યૂબ|યૂટ્યુબ/i.test(s);
 const videoSearch=/search|find|look for|look up|episode|video|play|watch|खोज|ढूंढ|सर्च|चलाओ|देख|શોધ|સર્ચ|ચાલુ|જુઓ/i.test(s);
 if(youtube&&videoSearch){
  let q=raw.replace(/\b(jarvis|please|open|go to|on|in|youtube|search|find|for|and|then|play|watch|the|video|episode)\b/gi," ")
   .replace(/यूट्यूब|खोलो|पर|खोजो|ढूंढो|सर्च|करो|चलाओ|देखो|पहला|એપિસોડ|યુટ્યુબ|યૂટ્યૂબ|શોધો|સર્ચ|કરો|ખોલો|પર|પહેલો/gi," ")
   .replace(/\s+/g," ").trim();
  const first=/first episode|episode\s*(?:one|1)|पहला एपिसोड|પહેલો એપિસોડ|પ્રથમ એપિસોડ/i.test(raw);
  if(first)q=q.replace(/\b(first|one|1)\b/gi," ").replace(/\s+/g," ").trim()+" episode 1 official";
  if(!q)q="popular videos";
  externalSearch(q,"youtube");
  if(/play|चलाओ|ચાલુ|watch/i.test(s))reply("YouTube search opened. Choose an officially available video and press Play; browsers cannot guarantee automatic playback in another tab.",false);
  return true;
 }
 if((m=raw.match(/^(?:\s*(?:jarvis[, ]*|please\s+)?)(?:search|find|look up|google search|google|search for|खोजो|खोज|सर्च करो|गूगल पर|શોધો|ગુગલ પર|સર્ચ કરો)\s+(.+)/i))){
  let q=m[1].trim();const engine=/youtube|यूट्यूब|યુટ્યુબ/i.test(q)?"youtube":/images?|photos?|तस्वीर|फोटो|છબી/i.test(q)?"images":/\bnews\b|समाचार|ખબર/i.test(q)?"news":"google";
  q=q.replace(/\b(youtube|on youtube|images?|photos?|news|about|for)\b|यूट्यूब|तस्वीर|फोटो|સમાચાર|ખબર/gi," ").trim();
  externalSearch(q||m[1],engine);return true;
 }
 if((m=raw.match(/^(?:please\s+)?(?:wikipedia|wiki|विकिपीडिया|વિકિપીડિયા)\s+(.+)/i))){wikiSearch(m[1]);return true;}
 if((m=raw.match(/^(?:search|find)\s+(?:github|stack\s*overflow|amazon|flipkart|spotify)\s+(.+)/i))){const engine=raw.match(/github|stack\s*overflow|amazon|flipkart|spotify/i)[0].replace(/\s/g,"").toLowerCase();externalSearch(m[1],engine);return true;}
 if((m=raw.match(/^(?:find|search|show)\s+(?:images?|photos?|pictures?)\s+(?:of\s+)?(.+)/i))){externalSearch(m[1],"images");return true;}
 if((m=raw.match(/^(?:find|search|show)\s+(?:videos?)\s+(?:about|of|for)?\s*(.+)/i))){externalSearch(m[1],"youtube");return true;}
 if((m=raw.match(/^(?:find|search)\s+(?:news)\s+(?:about|on)?\s*(.+)/i))){externalSearch(m[1],"news");return true;}
 if((m=raw.match(/^(?:translate|translation)\s+(.+?)\s+(?:to|into)\s+(hindi|gujarati|english|french|spanish|japanese)/i))){
  const lc={hindi:"hi",gujarati:"gu",english:"en",french:"fr",spanish:"es",japanese:"ja"};safeOpen("https://translate.google.com/?sl=auto&tl="+lc[m[2].toLowerCase()]+"&text="+encodeURIComponent(m[1])+"&op=translate",`Translating to ${m[2]}`);return true;
 }
 if((m=raw.match(/^(?:define|meaning of|what does)\s+(.+?)(?:\s+mean)?\??$/i))){safeOpen("https://www.google.com/search?q="+encodeURIComponent("define "+m[1]),"Definition: "+m[1]);return true;}
 if((m=raw.match(/(?:directions?|route)\s+(?:from\s+)?(.+?)\s+to\s+(.+)/i))){safeOpen("https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(m[1])+"&destination="+encodeURIComponent(m[2]),`Directions: ${m[1]} → ${m[2]}`);return true;}
 if((m=raw.match(/^(?:map|maps|show map|find|search|locate|where is|show traffic in)\s+(.+)/i))){googleMaps(m[1]);return true;}
 if(/near me|आसपास|नजदीक|નજીક/i.test(s)&&/restaurant|hospital|hotel|petrol|gas|coffee|pharmacy|medical|atm|cafe|रेस्टोरेंट|अस्पताल|હોસ્પિટલ/i.test(s)){googleMaps(raw);return true;}
 if(/^(?:open|launch|visit|go to|खोलो|खोल|ओपन|ખોલો|ખોલ|ઓપન)\s+/i.test(s)){
  const site=Object.keys(supportedSiteAliases).find(key=>supportedSiteAliases[key].test(s));
  if(site){safeOpen(SAFE_SITES[site],`Opening ${site}`);return true;}
  if(/my portfolio|portfolio|मेरा पोर्टफोलियो|પોર્ટફોલિયો/i.test(s)){safeOpen("/portfolio.html","Opening MR.bazz portfolio");return true;}
 }
 if(/^(?:show|list|display|मेरे|मेरा|મારી|મારા)\s*(?:my\s*)?(?:notes|नोट|नोट्स|નોંધ|નોંધો)/i.test(s)){niceList("notes");return true;}
 if(/^(?:clear|delete|remove all)\s+(?:my\s+)?notes|सारे नोट हटाओ|બધી નોંધ કાઢો/i.test(s)){writeItems("notes",[]);reply("All browser notes cleared.",false);return true;}
 if((m=raw.match(/^(?:add note|save note|take a note|note|remember this|नोट लिखो|नोट बनाओ|लिखो|નોંધ લખો|નોંધ કરો)\s*[:,-]?\s*(.+)/i))){const list=readItems("notes");list.push(m[1].trim());if(writeItems("notes",list))reply(`📝 Note saved (#${list.length}): ${m[1].trim()}`,false);return true;}
 if(/^(?:show|list|display|मेरे|મારા)\s*(?:my\s*)?(?:tasks|to dos?|todos|काम|ટાસ્ક|કામ)/i.test(s)){niceList("tasks");return true;}
 if(/^(?:clear|delete|remove all)\s+(?:my\s+)?(?:tasks|todos)/i.test(s)){writeItems("tasks",[]);reply("All tasks cleared.",false);return true;}
 if((m=raw.match(/^(?:add task|add todo|to do|remind me to|task|काम जोड़ो|યાદ કરાવ|ટાસ્ક ઉમેરો)\s+(.+)/i))){const tasks=readItems("tasks");tasks.push(m[1].trim());if(writeItems("tasks",tasks))reply(`✅ Task added (#${tasks.length}): ${m[1].trim()}. This is a saved task, not a background alarm.`,false);return true;}
 if((m=s.match(/^(?:complete|finish|remove|delete)\s+(?:task|todo)\s+(\d+)/i))){const tasks=readItems("tasks");const idx=Number(m[1])-1;if(idx<0||idx>=tasks.length)reply("That task number does not exist.",false);else{const [t]=tasks.splice(idx,1);writeItems("tasks",tasks);reply("Task removed: "+t,false);}return true;}
 if(/^(?:stop|cancel|clear)\s+(?:the\s+)?timer|टाइमर बंद|ટાઇમર બંધ/i.test(s)){if(activeTimer)clearTimeout(activeTimer);activeTimer=null;activeTimerDeadline=0;reply("Timer stopped.",false);return true;}
 if(/^(?:show|check|how much time left|remaining)\s*(?:on the\s*)?timer/i.test(s)){reply(activeTimer?`Timer remaining: ${Math.ceil((activeTimerDeadline-Date.now())/1000)} seconds.`:"No active timer.",false);return true;}
 if(/\b(timer|countdown)\b|टाइमर|ટાઇમર/i.test(s)&&/set|start|begin|for|लगाओ|लगाना|ચાલુ|સેટ|लग|લગાડો/i.test(s)){
  const seconds=parseDuration(s);if(seconds!==null)startCountdown(seconds);else reply("Try: set timer for 2 minutes or set timer for 30 seconds.",false);return true;
 }
 if(/^(?:switch|change|set)\s+(?:language\s+)?to\s+(hindi|gujarati|english)|^(?:switch|change|set)\s+(hindi|gujarati|english)|^(?:hindi|gujarati|english)\s+(?:language|mode)/i.test(s)){
  const code=/hindi/i.test(s)?"hi-IN":/gujarati/i.test(s)?"gu-IN":"en-US";languageSelect.value=code;languageSelect.dispatchEvent(new Event("change"));reply(`Language switched to ${code==="hi-IN"?"Hindi":code==="gu-IN"?"Gujarati":"English"}.`,false);return true;
 }
 if(/^(?:voice on|enable voice|speak on|आवाज चालू|અવાજ ચાલુ)/i.test(s)){if(!voiceEnabled)voiceToggle.click();reply("Voice replies enabled.",false);return true;}
 if(/^(?:voice off|disable voice|mute|आवाज बंद करो|અવાજ બંધ કરો)/i.test(s)){if(voiceEnabled)voiceToggle.click();reply("Voice replies disabled.",false);return true;}
 if(/^(?:list commands|show commands|all commands|command list|कमांड दिखाओ|કમાન્ડ બતાવો)/i.test(s)){browserCommandsHelp();return true;}
 if(/^(?:flip (?:a )?coin|toss (?:a )?coin)/i.test(s)){reply("🪙 "+(Math.random()<.5?"Heads":"Tails")+"!",false);return true;}
 if(/^(?:roll (?:a )?(?:dice|die))/i.test(s)){reply("🎲 You rolled "+(1+Math.floor(Math.random()*6)),false);return true;}
 if((m=s.match(/(?:random number|pick a number)\s+(\d+)\s+(?:to|and|-)\s+(\d+)/i))){const a=Number(m[1]),b=Number(m[2]);if(b-a>1000000||b<a)reply("Please choose a valid range.",false);else reply("Random number: "+(a+Math.floor(Math.random()*(b-a+1))),false);return true;}
 if(/^(?:generate|make)\s+(?:a\s+)?password/i.test(s)){
  if(!window.crypto?.getRandomValues){reply("Secure random generator unavailable in this browser.",false);return true;}
  const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";const bytes=new Uint8Array(20);crypto.getRandomValues(bytes);reply("Generated password (copy and save it safely): "+Array.from(bytes,n=>chars[n%chars.length]).join(""),false);return true;
 }
 if((m=raw.match(/^count letters? in\s+(.+)/i))){reply(`Characters: ${m[1].length} (including spaces).`,false);return true;}
 if((m=raw.match(/^(?:what is\s+)?(\d+(?:\.\d+)?)\s*(?:percent|%)\s+of\s+(\d+(?:\.\d+)?)/i))){reply("Answer: "+String(Number((Number(m[1])*Number(m[2])/100).toFixed(6))),false);return true;}
 if((m=s.match(/^(?:convert\s+)?(-?\d+(?:\.\d+)?)\s*(kilometers?|km|miles?|mi|celsius|fahrenheit|inches?|inch|centimeters?|cm|kilograms?|kg|pounds?|lbs?)\s+(?:to|in|into)\s+(kilometers?|km|miles?|mi|celsius|fahrenheit|inches?|inch|centimeters?|cm|kilograms?|kg|pounds?|lbs?)/i))){
  const amount=Number(m[1]),a=m[2].toLowerCase(),b=m[3].toLowerCase();const group=x=>/^km|kilometer/.test(x)?"km":/^mi|mile/.test(x)?"mi":/^cel/.test(x)?"c":/^fah/.test(x)?"f":/^in/.test(x)?"in":/^cm|centimeter/.test(x)?"cm":/^kg|kilogram/.test(x)?"kg":"lb";let result=null;const from=group(a),to=group(b);
  const factors={"km:mi":0.621371,"mi:km":1.609344,"in:cm":2.54,"cm:in":1/2.54,"kg:lb":2.2046226218,"lb:kg":1/2.2046226218};
  if(from===to)result=amount;else if(from==="c"&&to==="f")result=amount*9/5+32;else if(from==="f"&&to==="c")result=(amount-32)*5/9;else if(factors[`${from}:${to}`])result=amount*factors[`${from}:${to}`];
  reply(result===null?"I can't convert those units yet.":`${amount} ${a} = ${Number(result.toFixed(4))} ${b}`,false);return true;
 }
 if(/^(?:tell me a fact|random fact|fun fact)/i.test(s)){const facts=["Octopuses have three hearts.","Light from the Sun takes about 8 minutes to reach Earth.","A day on Venus is longer than its year.","Honeybees communicate through movement called a waggle dance.","Sharks existed before trees."];reply(facts[Math.floor(Math.random()*facts.length)]);return true;}
 if(/^(?:motivate me|give me a quote|inspire me)/i.test(s)){const quotes=["Small steps add up to big progress.","Consistency beats intensity when you keep showing up.","Make it work, then make it better.","Focus on the next useful step."];reply(quotes[Math.floor(Math.random()*quotes.length)]);return true;}
 return false;
}
function renderCommandLibrary(){
 const grid=document.getElementById("command-library"),cats=document.getElementById("command-categories"),filter=document.getElementById("command-filter"),count=document.getElementById("command-count"),allBtn=document.getElementById("show-all-commands");
 if(!grid||!cats||!filter)return;
 let active="All";
 const categories=["All",...COMMAND_CATALOG.map(([name])=>name)];
 function render(){
  cats.replaceChildren();for(const cat of categories){const b=document.createElement("button");b.type="button";b.className="category-chip"+(active===cat?" selected":"");b.textContent=cat;b.addEventListener("click",()=>{active=cat;render();});cats.append(b);}
  grid.replaceChildren();const needle=filter.value.trim().toLowerCase();let total=0;
  for(const [category,examples] of COMMAND_CATALOG){if(active!=="All"&&active!==category)continue;
   const filtered=examples.filter(x=>!needle||x.toLowerCase().includes(needle)||category.toLowerCase().includes(needle));if(!filtered.length)continue;
   const section=document.createElement("section");section.className="command-group";const heading=document.createElement("h3");heading.textContent=category;section.append(heading);
   for(const command of filtered){const b=document.createElement("button");b.type="button";b.className="command-item";b.textContent=command;b.title="Run command: "+command;b.addEventListener("click",()=>{processCommand(command);document.querySelector(".workspace")?.scrollIntoView({behavior:"smooth",block:"start"});});section.append(b);total++;}
   grid.append(section);
  }
  count.textContent=`${total} examples`;
  if(!total){const p=document.createElement("p");p.textContent="No commands matched. Try a different search.";grid.append(p);}
 }
 filter.addEventListener("input",render);allBtn.addEventListener("click",()=>{active="All";filter.value="";render();});render();
}
renderCommandLibrary();
