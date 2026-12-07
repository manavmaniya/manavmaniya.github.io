"use strict";
// MR.bazz JARVIS — browser assistant, not a cloud language model.
const $ = (selector) => document.querySelector(selector);
const chatLog = $("#chat-log");
const messageInput = $("#message-input");
const sendButton = $("#send-button");
const micButton = $("#mic-button");
const languageSelect = $("#language");
const listeningState = $("#listening-state");
const systemStatus = $("#system-status");
const clearButton = $("#clear-chat");
const voiceToggle = $("#voice-toggle");
const micSupport = $("#mic-support");
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const speechAvailable = typeof SpeechRecognitionAPI === "function";
const secureVoice = window.isSecureContext === true;
const sites = {
  google:"https://www.google.com/",youtube:"https://www.youtube.com/",
  gmail:"https://mail.google.com/",maps:"https://maps.google.com/",
  facebook:"https://www.facebook.com/",instagram:"https://www.instagram.com/",
  wikipedia:"https://www.wikipedia.org/",github:"https://github.com/",
  chatgpt:"https://chatgpt.com/"
};
let recognition = null;
let listening = false;
let starting = false;
let voiceEnabled = true;
let finalized = false;
let skipNextEndMessage = false;
const supportedLanguages = ["en-US","hi-IN","gu-IN"];
const messages = {
 "en-US": {
  ready:"Tap mic to speak · Enter to send", listening:"Listening… speak now", starting:"Starting microphone…", stopped:"Microphone stopped.", thinking:"Heard: ",
  unsupported:"Speech recognition isn't supported in this browser. Use Chrome or Edge, or type your command.", insecure:"Microphone needs HTTPS or localhost. Open the secure website, not a file:// page.",
  denied:"Microphone permission blocked. Tap the site settings icon near the address bar → Microphone → Allow, then reload.",
  noSpeech:"I couldn't hear speech. Try again in a quieter place.", network:"Speech recognition network error. Check internet and try again, or type your command.",
  busy:"The microphone is busy. Please try again.", noDevice:"No microphone detected. Check your device settings.",
  generic:"Voice input failed. Please try again or type your command.", readyToSpeak:"Microphone ready. Tap to speak.",
  greeting:"Hello! JARVIS is online. How can I help?", identity:"I am JARVIS, your browser-based assistant. I can answer simple commands, calculate, and open searches. I am not connected to an AI language model.",
  help:"I can tell time and date, calculate, tell a joke, open Google, YouTube, Gmail, Maps and other sites, or search the web. Try 'open YouTube', 'calculate 25 + 4', or 'search for science news'.",
  time:"The time is ", date:"Today is ", answer:"The answer is ", invalid:"I couldn't calculate that. Try: calculate 25 * 4.",
  opening:"Open ", searching:"Search results for: ", popup:"Your browser blocked the new tab. Use this link:",
  unknown:"I can't answer that directly without an AI model. You can search the web using this link:", cleared:"Chat cleared. Ready for your next command.", stoppedVoice:"Voice stopped.",
  jokes:["Why did the computer go to the doctor? It had a virus.","Why do programmers prefer dark mode? Because light attracts bugs."]
 },
 "hi-IN": {
  ready:"माइक दबाएँ और बोलें · लिखकर भी भेज सकते हैं", listening:"सुन रहा हूँ… अब बोलिए", starting:"माइक्रोफ़ोन चालू हो रहा है…", stopped:"माइक्रोफ़ोन बंद हो गया।", thinking:"सुना: ",
  unsupported:"इस ब्राउज़र में वॉइस रिकग्निशन उपलब्ध नहीं है। Chrome/Edge में खोलें या टाइप करें।", insecure:"माइक के लिए HTTPS या localhost ज़रूरी है। सुरक्षित वेबसाइट खोलें।",
  denied:"माइक की अनुमति बंद है। ब्राउज़र की साइट सेटिंग में Microphone → Allow करें, फिर पेज रीफ़्रेश करें।", noSpeech:"आवाज़ सुनाई नहीं दी। फिर से कोशिश करें।",
  network:"वॉइस सेवा में नेटवर्क की समस्या है। इंटरनेट जाँचें या टाइप करें।", busy:"माइक व्यस्त है। फिर कोशिश करें।",noDevice:"माइक्रोफ़ोन नहीं मिला। डिवाइस सेटिंग जाँचें।",generic:"वॉइस इनपुट में समस्या आई। फिर कोशिश करें।",readyToSpeak:"माइक तैयार है। बोलने के लिए दबाएँ।",
  greeting:"नमस्ते! जार्विस आपकी मदद के लिए तैयार है।", identity:"मैं जार्विस हूँ, एक ब्राउज़र आधारित सहायक। मैं सामान्य कमांड समझ सकता हूँ, गणना कर सकता हूँ और वेबसाइट खोल सकता हूँ। मेरे पास AI मॉडल नहीं जुड़ा है।",
  help:"आप समय, तारीख, गणना, चुटकुला, वेबसाइट खोलना या इंटरनेट पर सर्च करना पूछ सकते हैं। उदाहरण: 'यूट्यूब खोलो', 'समय बताओ', 'सर्च क्रिकेट'।",
  time:"अभी समय है ",date:"आज की तारीख है ",answer:"जवाब है ",invalid:"गणना समझ नहीं आई। उदाहरण: calculate 25 * 4.",opening:"खोलें: ",searching:"खोज परिणाम: ",popup:"ब्राउज़र ने नया टैब रोका है। इस लिंक को दबाएँ:",unknown:"मेरे पास AI मॉडल नहीं जुड़ा है। इंटरनेट पर खोजने के लिए इस लिंक को दबाएँ:",cleared:"चैट साफ़ कर दी गई है।",stoppedVoice:"आवाज़ बंद कर दी गई है।",
  jokes:["कंप्यूटर डॉक्टर के पास क्यों गया? उसे वायरस हो गया था!","प्रोग्रामर डार्क मोड क्यों पसंद करते हैं? क्योंकि रोशनी में बग आते हैं!"]
 },
 "gu-IN": {
  ready:"માઇક દબાવીને બોલો · લખીને પણ મોકલી શકો છો", listening:"સાંભળી રહ્યો છું… હવે બોલો", starting:"માઇક્રોફોન શરૂ થઈ રહ્યો છે…", stopped:"માઇક્રોફોન બંધ થયું.", thinking:"સાંભળ્યું: ",
  unsupported:"આ બ્રાઉઝરમાં વૉઇસ રેકગ્નિશન ઉપલબ્ધ નથી. Chrome/Edge વાપરો અથવા લખો.",insecure:"માઇક માટે HTTPS અથવા localhost જરૂરી છે. સુરક્ષિત વેબસાઇટ ખોલો.",denied:"માઇકની પરવાનગી બંધ છે. સાઇટ સેટિંગ્સમાં Microphone → Allow કરો અને પેજ રિફ્રેશ કરો.",noSpeech:"અવાજ સંભળાયો નથી. ફરી પ્રયાસ કરો.",network:"વૉઇસ સેવામાં નેટવર્ક સમસ્યા છે. ઇન્ટરનેટ તપાસો અથવા લખો.",busy:"માઇક વ્યસ્ત છે. ફરી પ્રયાસ કરો.",noDevice:"માઇક્રોફોન મળ્યો નથી. ડિવાઇસ સેટિંગ તપાસો.",generic:"વૉઇસ ઇનપુટમાં સમસ્યા આવી. ફરી પ્રયાસ કરો.",readyToSpeak:"માઇક તૈયાર છે. બોલવા માટે દબાવો.",
  greeting:"નમસ્તે! જાર્વિસ તમારી મદદ માટે તૈયાર છે.",identity:"હું જાર્વિસ છું, બ્રાઉઝર આધારિત સહાયક. હું સામાન્ય કમાન્ડ, ગણતરી અને વેબસાઇટ ખોલવામાં મદદ કરી શકું છું. મારી સાથે AI મોડેલ જોડાયેલું નથી.",help:"તમે સમય, તારીખ, ગણતરી, જોક, વેબસાઇટ ખોલવાનું અને વેબ સર્ચ પૂછી શકો છો. ઉદાહરણ: 'યુટ્યુબ ખોલો', 'સમય બતાવો'.",
  time:"અત્યારે સમય છે ",date:"આજની તારીખ છે ",answer:"જવાબ છે ",invalid:"ગણતરી સમજાઈ નથી. ઉદાહરણ: calculate 25 * 4.",opening:"ખોલો: ",searching:"શોધ પરિણામ: ",popup:"બ્રાઉઝરે નવું ટૅબ અટકાવ્યું છે. આ લિંક દબાવો:",unknown:"મારી સાથે AI મોડેલ જોડાયેલું નથી. ઇન્ટરનેટ પર શોધવા આ લિંક દબાવો:",cleared:"ચેટ સાફ થઈ ગઈ છે.",stoppedVoice:"અવાજ બંધ કરી દીધો.",
  jokes:["કમ્પ્યુટર ડૉક્ટર પાસે કેમ ગયું? તેને વાયરસ થયો હતો!","પ્રોગ્રામરને ડાર્ક મોડ કેમ ગમે છે? કારણ કે પ્રકાશમાં બગ આવે છે!"]
 }
};
function lang(){return supportedLanguages.includes(languageSelect.value)?languageSelect.value:"en-US";}
function T(key){return messages[lang()][key];}
function status(text){listeningState.textContent=text;}
function addMessage(text,sender="assistant",link=null){
 const item=document.createElement("article");item.className=`message ${sender}`;
 const label=document.createElement("span");label.className="message-tag";label.textContent=sender==="user"?"YOU":"JARVIS";
 const p=document.createElement("p");p.textContent=text;item.append(label,p);
 if(link){const a=document.createElement("a");a.href=link;a.target="_blank";a.rel="noopener noreferrer";a.textContent=link;item.append(a);}
 chatLog.append(item);chatLog.scrollTop=chatLog.scrollHeight;
}
function speak(text){
 if(!voiceEnabled || !("speechSynthesis" in window))return;
 try{
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang();u.rate=.96;
  const voices=speechSynthesis.getVoices();
  const match=voices.find(v=>v.lang.toLowerCase()===lang().toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(lang().slice(0,2).toLowerCase()));
  if(match)u.voice=match;
  speechSynthesis.speak(u);
 }catch(e){console.warn("Speech output unavailable",e);}
}
function reply(text,read=true,link=null){addMessage(text,"assistant",link);if(read)speak(text);}
function openLink(url,description){
 // Voice results are asynchronous, so browser popup blockers may reject window.open.
 const opened=window.open(url,"_blank");
 if(opened){try{opened.opener=null;}catch{}reply(description,false);}
 else reply(T("popup"),false,url);
}
function searchWeb(q,engine="google"){
 const url=(engine==="youtube"?"https://www.youtube.com/results?search_query=":"https://www.google.com/search?q=")+encodeURIComponent(q);
 openLink(url,T("searching")+q);
}
function calculate(expression) {
  // Accept only arithmetic characters; never execute arbitrary JavaScript.
  const cleaned = expression.replace(/,/g, "").replace(/[×]/g, "*").replace(/[÷]/g, "/").replace(/[−]/g, "-").trim();
  if (!cleaned || !/^[0-9+\-*/().%\s]+$/.test(cleaned)) return null;
  try {
    const tokens = cleaned.match(/(?:\d+(?:\.\d*)?|\.\d+|[()+\-*/%])/g) || [];
    if (tokens.join("") !== cleaned.replace(/\s/g, "")) return null;
    let index = 0;
    function primary() {
      const token = tokens[index++];
      if (token === "(") {
        const value = sum();
        if (tokens[index++] !== ")") throw new Error("Bracket mismatch");
        return value;
      }
      if (token === "+") return primary();
      if (token === "-") return -primary();
      if (token === undefined || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) throw new Error("Invalid number");
      return Number(token);
    }
    function product() {
      let value = primary();
      while (["*", "/", "%"].includes(tokens[index])) {
        const operator = tokens[index++];
        const right = primary();
        if ((operator === "/" || operator === "%") && right === 0) throw new Error("Cannot divide by zero");
        value = operator === "*" ? value * right : operator === "/" ? value / right : value % right;
      }
      return value;
    }
    function sum() {
      let value = product();
      while (tokens[index] === "+" || tokens[index] === "-") {
        const operator = tokens[index++];
        const right = product();
        value = operator === "+" ? value + right : value - right;
      }
      return value;
    }
    const result = sum();
    if (index !== tokens.length || !Number.isFinite(result)) return null;
    return Number(result.toFixed(8)).toString();
  } catch {
    return null;
  }
}

function normalized(raw){return raw.toLowerCase().normalize("NFKC").replace(/[?!।,]/g," ").replace(/\s+/g," ").trim();}
function has(s,parts){return parts.some(p=>s.includes(p));}
function pickSite(s){
 const aliases={google:["google","गूगल","ગુગલ"],youtube:["youtube","यूट्यूब","यूटयूब","યુટ્યુબ","યૂટ્યૂબ"],
 gmail:["gmail","जीमेल","જીમેલ"],maps:["maps","मैप","નકશો","મેપ"],facebook:["facebook","फेसबुक","ફેસબુક"],
 instagram:["instagram","इंस्टाग्राम","ઇન્સ્ટાગ્રામ"],wikipedia:["wikipedia","विकिपीडिया","વિકિપીડિયા"],github:["github","गिटहब","ગિટહબ"],chatgpt:["chatgpt","चैटजीपीटी","ચેટજીપીટી"]};
 return Object.keys(aliases).find(key=>has(s,aliases[key]))||null;
}
function parseMath(text){
 let expr=text.replace(/[?=।]/g,"");
 const dict=[[/\b(times|multiplied by|into)\b|गुणा|गुना|ગુણા/gi,"*"],[/\b(divided by|divide by)\b|भाग|ભાગ/gi,"/"],[/\b(plus|add)\b|जोड़|जोड़|प्लस|સરવાળો|પ્લસ/gi,"+"],[/\b(minus|subtract)\b|घटा|माइनस|બાદ|માઇનસ/gi,"-"]];
 dict.forEach(([re,x])=>expr=expr.replace(re,x));
 expr=expr.replace(/^(.*?)(calculate|what is|what's|गणना|हिसाब|कितना|કેટલા|ગણતરી)\s*/i,"");
 return calculate(expr.trim());
}
function processCommand(raw){
 const original=raw.trim();if(!original)return;
 const s=normalized(original);addMessage(original,"user");
 if (handleAdvanced(original, s)) return;
 if(has(s,["stop voice","stop speaking","चुप","बोलना बंद","અવાજ બંધ","શાંત રહો"])){
  window.speechSynthesis?.cancel();reply(T("stoppedVoice"),false);return;
 }
 if(has(s,["help","commands","what can you do","मदद","क्या कर सकते","મદદ","શું કરી શકો"]))return reply(T("help"));
 if(has(s,["who are you","your name","तुम कौन","आप कौन","तुम्हारा नाम","તમે કોણ","તમારું નામ"]))return reply(T("identity"));
 if(/^(hi|hello|hey|hii|namaste|नमस्ते|नमस्कार|નમસ્તે|કેમ છો)(\s|$)/i.test(s))return reply(T("greeting"));
 if(has(s,["weather","temperature","forecast","मौसम","तापमान","હવામાન","તાપમાન"]))return openLink("/weather",T("opening")+"Weather");
 if(has(s,["time","समय","टाइम","वक्त","कितने बजे","સમય","કેટલા વાગ્યા","ટાઇમ"]))return reply(T("time")+new Date().toLocaleTimeString(lang(),{hour:"numeric",minute:"2-digit"}));
 if(has(s,["date","today's date","तारीख","आज कौन सा दिन","आज की डेट","તારીખ","આજનો દિવસ","આજની તારીખ"]))return reply(T("date")+new Date().toLocaleDateString(lang(),{weekday:"long",year:"numeric",month:"long",day:"numeric"}));
 if(has(s,["joke","make me laugh","चुटकुला","जोक","मजाक","જોક","મજાક","ટુચકો"])){
  const jokes=T("jokes");return reply(jokes[Math.floor(Math.random()*jokes.length)]);
 }
 if(has(s,["calculate","what is ","what's ","गणना","हिसाब","कितना","ગણતરી","કેટલા"]) && /[\d०-९૦-૯]/.test(s)){
  const digits=s.replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/[૦-૯]/g,c=>String(c.charCodeAt(0)-0xAE6));
  const result=parseMath(digits);return reply(result===null?T("invalid"):T("answer")+result);
 }
 const site=pickSite(s);
 const searchWord=has(s,["search","find","look up","खोज","ढूंढ","सर्च","शोध","સર્ચ","શોધો","શોધ"]);
 const openWord=has(s,["open","खोल","खोलो","खोलिए","ओपन","खोल दे","ખોલ","ઓપન","ચાલુ કર"]);
 if(site && openWord)return openLink(sites[site],T("opening")+site);
 if(searchWord){
  let q=original.replace(/^(please\s+)?(search|find|look up|search for|खोजो|खोज|ढूंढो|सर्च करो|सर्च|શોધો|શોધ|સર્ચ કરો|સર્ચ)\s*/i,"").trim();
  let engine="google";
  if(has(s,["youtube","यूट्यूब","યુટ્યુબ"]) && q){engine="youtube";q=q.replace(/youtube|यूट्यूब|યુટ્યુબ/gi,"").trim();}
  return searchWeb(q||original,engine);
 }
 if(site && s===site)return openLink(sites[site],T("opening")+site);
 return reply(T("unknown"),false,"https://www.google.com/search?q="+encodeURIComponent(original));
}
function send(){const value=messageInput.value.trim();if(!value)return;messageInput.value="";processCommand(value);messageInput.focus();}
sendButton.addEventListener("click",send);
messageInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();send();}});
document.querySelectorAll("[data-command]").forEach(b=>b.addEventListener("click",()=>processCommand(b.dataset.command)));
clearButton.addEventListener("click",()=>{chatLog.replaceChildren();reply(T("cleared"),false);});
voiceToggle.addEventListener("click",()=>{
 voiceEnabled=!voiceEnabled;voiceToggle.textContent=voiceEnabled?"🔊 Voice on":"🔇 Voice off";
 voiceToggle.setAttribute("aria-pressed",String(voiceEnabled));
 if(!voiceEnabled && "speechSynthesis" in window)speechSynthesis.cancel();
});
function resetMic(){listening=false;starting=false;micButton.classList.remove("listening","processing");micButton.setAttribute("aria-label","Start voice input");systemStatus.textContent="SYSTEM ONLINE";}
function showVoiceError(code){
 const key=({"not-allowed":"denied","service-not-allowed":"denied","audio-capture":"noDevice","no-speech":"noSpeech","network":"network","aborted":"stopped","language-not-supported":"unsupported"})[code]||"generic";
 status(T(key));
}
function prepareRecognition(){
 const r=new SpeechRecognitionAPI();r.lang=lang();r.continuous=false;r.interimResults=true;r.maxAlternatives=1;
 r.addEventListener("start",()=>{starting=false;listening=true;finalized=false;micButton.classList.add("listening");micButton.classList.remove("processing");micButton.setAttribute("aria-label","Stop voice input");status(T("listening"));systemStatus.textContent="VOICE INPUT ACTIVE";});
 r.addEventListener("result",e=>{
  let partial="",final="";
  for(let i=e.resultIndex;i<e.results.length;i++){
   if(e.results[i].isFinal)final+=e.results[i][0].transcript;
   else partial+=e.results[i][0].transcript;
  }
  if(partial)status(T("thinking")+partial);
  if(final.trim()&&!finalized){finalized=true;status(T("thinking")+final);processCommand(final.trim());}
 });
 r.addEventListener("error",e=>{showVoiceError(e.error);skipNextEndMessage=true;resetMic();});
 r.addEventListener("end",()=>{
  resetMic();
  if(skipNextEndMessage){skipNextEndMessage=false;return;}
  if(!finalized)status(T("stopped"));
 });
 return r;
}
if(!secureVoice){micButton.disabled=true;status(T("insecure"));micSupport.textContent="Microphone requires HTTPS or localhost";}
else if(!speechAvailable){micButton.disabled=true;status(T("unsupported"));micSupport.textContent="Speech recognition unavailable on this browser/device";}
else{
 micButton.addEventListener("click",()=>{
  if(listening||starting){try{recognition?.stop();}catch{}resetMic();status(T("stopped"));return;}
  try{
   if("speechSynthesis" in window)speechSynthesis.cancel();
   recognition=prepareRecognition();recognition.lang=lang();starting=true;status(T("starting"));
   micButton.classList.add("processing");recognition.start();
  }catch(e){resetMic();status(T("busy"));console.warn("Voice start failed",e);}
 });
}
languageSelect.addEventListener("change",()=>{
 if(recognition&&(listening||starting)){skipNextEndMessage=true;try{recognition.abort();}catch{}resetMic();}
 if("speechSynthesis" in window)speechSynthesis.cancel();
 status(!secureVoice?T("insecure"):!speechAvailable?T("unsupported"):T("readyToSpeak"));
 try{localStorage.setItem("mrbazz-jarvis-language",lang());}catch{}
});
try{const saved=localStorage.getItem("mrbazz-jarvis-language");if(supportedLanguages.includes(saved))languageSelect.value=saved;}catch{}
if(!secureVoice)status(T("insecure"));else if(!speechAvailable)status(T("unsupported"));else status(T("ready"));
if("speechSynthesis" in window){window.addEventListener("load",()=>speechSynthesis.getVoices());}
