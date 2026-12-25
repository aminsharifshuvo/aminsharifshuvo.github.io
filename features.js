
(function(){
"use strict";
/* 1 countdowns */
function tick(){document.querySelectorAll("[data-live-countdown]").forEach(function(el){
 var t=new Date(el.getAttribute("data-live-countdown")).getTime()-Date.now();
 if(t<=0){el.textContent="Started / date reached";return;}
 var d=Math.floor(t/864e5),h=Math.floor(t/36e5)%24,m=Math.floor(t/6e4)%60,s=Math.floor(t/1e3)%60;
 el.textContent=d+"d "+h+"h "+m+"m "+s+"s";});}
tick();setInterval(tick,1000);
/* 2 daily ayat (14 verified, rotates by date) */
var ayat=[
["فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ","So remember Me; I will remember you. Be grateful to Me and do not deny Me.","Quran 2:152"],
["إِنَّ اللَّهَ مَعَ الصَّابِرِينَ","Indeed, Allah is with the patient.","Quran 2:153"],
["وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ","And when My servants ask you concerning Me — indeed I am near.","Quran 2:186"],
["لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا","Allah does not charge a soul except with that within its capacity.","Quran 2:286"],
["فَإِنَّ مَعَ الْعُسْرِ يُسْرًا","For indeed, with hardship will be ease.","Quran 94:5"],
["إِنَّ مَعَ الْعُسْرِ يُسْرًا","Indeed, with hardship comes ease.","Quran 94:6"],
["أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ","Unquestionably, by the remembrance of Allah hearts are assured.","Quran 13:28"],
["وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ","And whoever relies upon Allah — then He is sufficient for him.","Quran 65:3"],
["إِنَّ اللَّهَ يُحِبُّ الْمُحْسِنِينَ","Indeed, Allah loves the doers of good.","Quran 2:195"],
["وَقُل رَّبِّ زِدْنِي عِلْمًا","And say: My Lord, increase me in knowledge.","Quran 20:114"],
["إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ","The believers are but brothers.","Quran 49:10"],
["يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَكُونُوا مَعَ الصَّادِقِينَ","O you who believe, fear Allah and be with those who are true.","Quran 9:119"],
["وَمَا خَلَقْتُ الْجِنَّ وَالْإِنسَ إِلَّا لِيَعْبُدُونِ","And I did not create the jinn and mankind except to worship Me.","Quran 51:56"],
["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","Our Lord, give us in this world good and in the Hereafter good and shield us from the punishment of the Fire.","Quran 2:201"]];
var aEl=document.getElementById("daily-ayat");
if(aEl){var n=Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/864e5);
 var it=ayat[((n%ayat.length)+ayat.length)%ayat.length];
 aEl.querySelector(".arabic").textContent=it[0];aEl.querySelector(".meaning").textContent="“"+it[1]+"”";aEl.querySelector(".ref").textContent=it[2];}
/* 3 video search/filter */
var vs=document.getElementById("video-search");
if(vs){var cards=[].slice.call(document.querySelectorAll("[data-video-card]"));var cat="all";
 function filt(){var q=vs.value.toLowerCase();var shown=0;cards.forEach(function(c){
  var ok=(cat==="all"||c.getAttribute("data-cat")===cat)&&c.textContent.toLowerCase().indexOf(q)>-1;
  c.classList.toggle("hidden-card",!ok);if(ok)shown++;});
  var e=document.getElementById("video-empty");if(e)e.style.display=shown?"none":"block";}
 vs.addEventListener("input",filt);
 document.querySelectorAll("[data-video-filter]").forEach(function(b){b.addEventListener("click",function(){
  cat=b.getAttribute("data-video-filter");document.querySelectorAll("[data-video-filter]").forEach(function(x){x.classList.toggle("active",x===b);});filt();});});}
/* 8 visitor total (real GoatCounter public counter) */
var vc=document.getElementById("visitor-map-count");
if(vc){fetch("https://aminsharifshuvo.goatcounter.com/counter/TOTAL.json").then(function(r){return r.json();})
 .then(function(d){vc.textContent=(d.count||d.count_unique||"0")+" total visits counted";})
 .catch(function(){vc.textContent="Live count unavailable right now";});}
/* 9 Bangla/English main UI */
var dict={"Home":"হোম","Quran":"কুরআন","Hadith":"হাদীস","Videos":"ভিডিও","Updates":"আপডেট","Tools":"টুলস","AI Zone":"এআই জোন","Explore":"এক্সপ্লোর","Chat":"চ্যাট","Islamic Tools":"ইসলামিক টুলস","BD Services":"বিডি সেবা","Islamic":"ইসলামিক","Services":"সেবা","Pets":"পোষা প্রাণী","CV":"সিভি","Contact":"যোগাযোগ","Blog":"ব্লগ","Conference":"কনফারেন্স","Downloads":"ডাউনলোড","Contact Me":"আমার সাথে যোগাযোগ","My Videos":"আমার ভিডিও","Hadith of the Day":"আজকের হাদীস","Ayat of the Day":"আজকের আয়াত","Live Countdowns":"লাইভ কাউন্টডাউন","Achievement Timeline":"অর্জনের টাইমলাইন","Visitor Map":"ভিজিটর ম্যাপ","Sections":"বিভাগ","Connect":"সংযোগ","About Me":"আমার সম্পর্কে","Projects":"প্রজেক্ট","Search videos or topics…":"ভিডিও বা বিষয় খুঁজুন…","All":"সব","Manners":"শিষ্টাচার","Nature":"প্রকৃতি","Send via Email":"ইমেইলে পাঠান","Your name":"আপনার নাম","Your email":"আপনার ইমেইল","Message":"বার্তা"};
var rev={};Object.keys(dict).forEach(function(k){rev[dict[k]]=k;});
function setLang(lang){try{localStorage.setItem("ass-lang",lang);}catch(e){}
 document.documentElement.lang=lang==="bn"?"bn":"en";
 var map=lang==="bn"?dict:rev;
 var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(node){var t=node.nodeValue.trim();if(map[t])node.nodeValue=node.nodeValue.replace(t,map[t]);});
 document.querySelectorAll("input[placeholder]").forEach(function(i){if(map[i.placeholder])i.placeholder=map[i.placeholder];});
 var b=document.getElementById("lang-toggle");if(b)b.textContent=lang==="bn"?"English":"বাংলা";}
var top=document.querySelector(".topbar-in");
if(top&&!document.getElementById("lang-toggle")){var btn=document.createElement("button");
 btn.id="lang-toggle";btn.className="lang-toggle";btn.type="button";btn.textContent="বাংলা";
 btn.setAttribute("aria-label","Bangla / English switch");top.appendChild(btn);
 btn.addEventListener("click",function(){setLang(document.documentElement.lang==="bn"?"en":"bn");});}
var saved="en";try{saved=localStorage.getItem("ass-lang")||"en";}catch(e){}
if(saved==="bn")setLang("bn");
})();
