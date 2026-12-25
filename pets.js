/* Pets & Birds guide — data-driven cards, incubation, symptom checker, food safety, Pet AI Assistant (rule-based). */
(function(){
'use strict';
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var TYPES=['All','Cage Birds','Pigeons','Poultry','Fish','Small Mammals','Farm'];
var PETS=[
{n:'Budgerigar (Budgie)',t:'Cage Birds',b:5,life:'10–15 years',house:'Flight cage min 60×40×40 cm for a pair; wider is better. Natural wood perches, swing, cuttlebone.',temp:'18–30°C; avoid drafts, harsh noon sun, mosquito coils.',diet:'Seed mix (millet, canary seed) or pellets 1.5–2 tsp/day; leafy greens (coriander, spinach in moderation, kolmi shak washed), carrot, corn, capsicum 3–4x/week; fruit small piece 1–2x/week; sprouted moong/chola weekly; cuttlebone + mineral block always; grit not essential for budgies (they hull seeds) — small amount optional; vitamin supplement only if vet advises or breeding, not daily in water long-term.',unsafe:'Avocado, chocolate, onion, garlic, salt, caffeine, fruit seeds/pits, fried food, milk.',breed:'Maturity 8–12 months. Clutch 4–6 eggs, incubation 18–21 days, chicks fledge ~5 weeks. Rest hens between clutches; max 2–3 clutches/year.',diseases:'Scaly face mites (crusty beak/feet — vet treatment, isolate); French moult (feather loss in young — hygiene, rest breeding); fatty liver (seed-only diet, obesity — more greens/exercise); crop infection/sour crop (vomiting, smell — urgent vet); egg binding (straining, sitting low — emergency vet); diarrhoea (dirty water/food, infection — clean, warmth, vet if >24h).',care:'Social — keep in pairs/groups. 10–12h sleep covered at night. Bath bowl or misting. Trim nails only if overgrown, by experienced hand.'},
{n:'Cockatiel',t:'Cage Birds',b:4,life:'15–25 years',house:'Cage min 70×50×60 cm for one/pair, wide bars spacing 1.5–2 cm, toys to chew, shower perch.',temp:'18–30°C; night frights possible — dim night light, cover partly.',diet:'Cockatiel seed mix + pellets 2–3 tbsp/day; vegetables daily (carrot, peas, corn, leafy greens, capsicum); fruit 2x/week; cooked rice/pasta plain small amount; sprouts; cuttlebone always; egg food during breeding/moult; calcium if laying.',unsafe:'Avocado, chocolate, onion, garlic, salt, caffeine, seeds/pits, alcohol, Teflon fumes.',breed:'Maturity 12–18 months. Clutch 4–6, incubation 18–21 days, both parents feed. Weaning 8–10 weeks.',diseases:'Night fright injuries; feather plucking (boredom, liver, skin — vet + enrichment); respiratory infection (tail bobbing, wheeze — urgent); egg binding (emergency); psittacosis (flu-like, droppings — vet, hygiene, can affect humans); vitamin A deficiency (seed-only).',care:'Gentle, dusty feathers — airy room. Daily out-of-cage time in safe room, fans off. Whistle training, no punishment.'},
{n:'Lovebird',t:'Cage Birds',b:3,life:'10–20 years',house:'Cage min 60×45×45 cm pair; strong beak — metal dishes, chew toys, shredding material.',temp:'18–30°C; protect from cold drafts in winter.',diet:'Small parrot seed/pellets 2 tbsp/day; vegetables daily; fruit 2–3x/week (guava, papaya, apple without seeds); sprouted seeds; cuttlebone; egg food in breeding.',unsafe:'Avocado, chocolate, onion, garlic, salt, caffeine, fruit pits/seeds.',breed:'Maturity 10–12 months. Clutch 4–6, incubation 21–23 days (hen mostly). Nest box with soft nesting material.',diseases:'Feather plucking/aggression (hormonal, small cage); egg binding; beak/feather disease (PBFD — feather loss, vet test, isolate); respiratory infection; obesity on sunflower-heavy seed.',care:'Bonded pairs; single birds need much attention. Can be nippy — patient training. Do not mix with smaller finches.'},
{n:'Zebra Finch',t:'Cage Birds',b:5,life:'5–10 years',house:'Flight cage min 60×40×40 cm pair; horizontal space to fly, small perches, nest basket if breeding.',temp:'18–30°C; very sensitive to cold drafts and smoke.',diet:'Finch seed (millets) 1 tsp/bird/day; egg food weekly/breeding; greens (coriander, lettuce washed), cucumber, corn; millet spray treat; cuttlebone + grit small dish (finches use grit); vitamin in breeding only.',unsafe:'Avocado, chocolate, onion, garlic, salt, caffeine, apple seeds.',breed:'Maturity 6–9 months. Clutch 4–6, incubation 12–14 days, fledge ~3 weeks. Prolific — remove nest to rest.',diseases:'Egg binding (small hen, calcium lack — emergency); air sac mites (clicking breath — vet); scaly leg mites; diarrhoea from dirty greens/water; feather loss from overcrowding.',care:'Keep in pairs/groups, gentle beeping. Minimal handling. Clean water daily; bath dish loved.'},
{n:'Java Sparrow',t:'Cage Birds',b:4,life:'7–12 years',house:'Flight cage min 70×45×45 cm pair; strong beak cracks paddy rice.',temp:'18–30°C; hardy in Bangladesh climate with shade/water.',diet:'Paddy rice, millets, canary seed; greens, corn, cucumber; egg food in breeding; cuttlebone + grit.',unsafe:'Avocado, chocolate, onion, garlic, salt, caffeine, mouldy seed.',breed:'Maturity 8–12 months. Clutch 4–6, incubation 13–15 days. Nest box/basket.',diseases:'Obesity (paddy-only); egg binding; mites; respiratory from dust/dirty cage; diarrhoea.',care:'Calm, social. Note: Java sparrow is captive-bred pet species — never confuse with wild native birds, which must not be caged.'},
{n:'Diamond Dove',t:'Cage Birds',b:4,life:'10–15 years',house:'Wide cage min 70×45×45 cm pair; flat perches, seed on floor tray also.',temp:'18–30°C; cold-sensitive, cover winter nights.',diet:'Small dove/finch seed, millets; greens chopped; grit + cuttlebone/mineral; egg food breeding.',unsafe:'Avocado, chocolate, onion, garlic, salt, caffeine.',breed:'Maturity 6–9 months. Clutch 2 eggs, incubation 13–14 days, both parents feed crop milk.',diseases:'Egg binding; canker (yellow mouth plaques — vet, hygiene); worms (deworm per vet schedule); diarrhoea; mites.',care:'Peaceful, soft cooing. Ground feeders — clean floor daily. Gentle handling only.'},
{n:'Pigeon (Homing / Fancy)',t:'Pigeons',b:4,life:'10–20 years',house:'Loft/coop dry, ventilated, predator-proof; perch + nest bowl per pair; flight/exercise space.',temp:'Hardy; shade + water in summer, dry draft-free loft in winter/monsoon.',diet:'Grain mix: corn, wheat, peas, sorghum, millet 30–40 g/day; greens occasionally; grit + mineral mix always (essential); clean water daily, bath pan weekly; breeding: extra peas/protein.',unsafe:'Salt, avocado, chocolate, onion, garlic, caffeine, mouldy grain (aflatoxin), raw dry beans large amount.',breed:'Maturity 5–7 months. Clutch 2 eggs, incubation 17–19 days, both parents; squabs wean 4–5 weeks.',diseases:'Canker/trichomoniasis (yellow throat plaques, weight loss — vet medicine, clean water); salmonella/paratyphoid (diarrhoea, wing droop — isolate, vet); PMV/Newcastle (twisted neck, green droppings — urgent vet, vaccination where advised); coccidia/worms (deworm schedule by vet); respiratory (dust, ammonia from droppings).',care:'Daily loft cleaning prevents most disease. Deworm and vaccinate only per vet/local schedule — no home dosage guessing. Homing training gradual, never in storms/heat.'},
{n:'Quail (Japanese)',t:'Poultry',b:4,life:'3–5 years',house:'Floor pen/cage 0.1 m²/bird min, dry litter, hide cover; males can fight — ratio 1 male : 3–5 females.',temp:'Adults 18–30°C; chicks need brooder warmth first weeks (vet/breeder guidance).',diet:'Quail/gamebird or layer crumble (higher protein than chicken); greens; oyster shell grit for layers; clean water always (shallow drinker for chicks).',unsafe:'Salt, avocado, chocolate, onion, garlic, mouldy feed, raw potato peel.',breed:'Laying from 6–8 weeks. Incubation 17–18 days (incubator; hens rarely brood).',diseases:'Coccidiosis (bloody droppings in young — urgent vet, dry litter); respiratory (ammonia/dust); egg binding; feather pecking (crowding, light, protein); worms.',care:'Quiet, good for rooftop/balcony with hygiene. Collect eggs daily. Protect from cats/rats.'},
{n:'Deshi Chicken',t:'Poultry',b:4,life:'5–10 years',house:'Coop + run, dry litter, perch, nest box; predator-proof wire; space to scratch.',temp:'Shade/water summer; dry warm coop winter; monsoon mud causes disease.',diet:'Layer feed or balanced grain + protein; greens, kitchen greens without salt/oil; oyster shell grit; clean water always; chicks starter feed.',unsafe:'Salt, avocado, chocolate, onion, garlic (large), raw dry beans, mouldy feed, caffeine.',breed:'Broody deshi hens hatch in 21 days. Clutch 8–12 under hen. Vaccination schedule (Ranikhet/Newcastle etc.) via local livestock office/vet.',diseases:'Ranikhet/Newcastle (sudden death, twisted neck — vaccination essential, urgent vet); fowl pox (scabs comb/face); coccidiosis chicks; worms (deworm per vet); respiratory/CRD (sneezing, swollen face); lice/mites (dust bath, coop cleaning).',care:'Dust bath area, daily egg collection, isolate sick birds immediately, wash hands after handling.'},
{n:'Duck',t:'Poultry',b:3,life:'8–12 years',house:'Pen with dry shelter + swimming/bathing water changed often; secure from predators.',temp:'Hardy; shade summer, dry bedding winter; ducklings need warmth + shallow water only.',diet:'Duck/layer pellets; greens, peas, corn; grit/oyster shell layers; water deep enough to clear nostrils while eating. Niacin important for ducklings (proper feed).',unsafe:'Salt, avocado, chocolate, onion, garlic, bread as main food, mouldy feed (aflatoxin very dangerous).',breed:'Incubation 28 days (Muscovy ~35). Broody ducks or incubator with humidity control.',diseases:'Duck plague/viral enteritis (vaccination where advised); botulism (stagnant water, paralysis — emergency); niacin deficiency (leg weakness ducklings); worms; bumblefoot (hard floors).',care:'Messy water — hygiene daily. Never leave ducklings in deep water unattended.'},
{n:'Rabbit',t:'Small Mammals',b:3,life:'8–12 years',house:'Large pen/cage min 120×60 cm + daily exercise area; litter box, hide house, chew wood.',temp:'16–26°C ideal; heatstroke risk in Bangladesh summer — shade, fan, cool tile, water.',diet:'Unlimited grass hay (80% diet); leafy greens daily (coriander, lettuce, kolmi in moderation washed); pellets small measured amount; fruit/carrot tiny treat; fresh water bowl+bottle. No iceberg lettuce large amount, no sugary treats.',unsafe:'Chocolate, onion, garlic, avocado, potato, beans, rhubarb, salty/sugary human food, lawn clippings (ferment).',breed:'Gestation 28–32 days. Spay/neuter discussion with vet prevents cancers/aggression; do not breed casually.',diseases:'GI stasis (not eating/pooping — emergency vet same day); dental overgrowth (drooling, weight loss — hay prevents); ear mites; sore hocks (wire floors); heatstroke (panting, limp — cool gradually, urgent vet); snuffles/respiratory.',care:'Never pick up by ears; support body. Litter trainable. Deworm only if vet advises.'},
{n:'Guinea Pig',t:'Small Mammals',b:4,life:'5–8 years',house:'Cage min 120×60 cm for pair; fleece/bedding, hideys, no wire floor.',temp:'18–26°C; heat and drafts dangerous.',diet:'Unlimited hay; guinea-pig pellets; vitamin C daily via capsicum, coriander, guava, leafy greens (they cannot make vitamin C); fruit tiny treat; fresh water.',unsafe:'Chocolate, onion, garlic, avocado, potato, dairy, sugary treats, iceberg lettuce excess.',breed:'Gestation 59–72 days; breeding risky for older sows — avoid casual breeding.',diseases:'Scurvy/vitamin C deficiency (limping, rough coat); respiratory infection (urgent); mites/lice (scratching, hair loss); dental problems; bloat (not eating — emergency).',care:'Social — keep same-sex pairs. Gentle, vocal. Nail trim regularly.'},
{n:'Aquarium Fish (Guppy, Molly, Goldfish, Betta, Polar Parrot)',t:'Fish',b:4,life:'Guppy 2–3y, Molly 3–5y, Goldfish 10–20y, Betta 3–5y, Polar parrot 8–10y',house:'Guppy/molly 40L+ group; betta 20L+ alone heated/filtered; goldfish 75L+ (grows large, coldwater); polar parrot cichlid 80L+ pair, caves. Filter + cycle tank before fish.',temp:'Tropical 24–28°C; goldfish 18–24°C. Stable temperature, avoid direct sun algae/heat.',diet:'Quality flakes/pellets eaten in 2 minutes 1–2x/day; frozen bloodworm/brine shrimp weekly; goldfish veg (peas shelled, greens); betta protein pellets; polar parrot cichlid pellets. Overfeeding is the top killer.',unsafe:'Human food, bread, salty/oily food, expired food; sudden untreated tap water (chlorine) — use conditioner, match temperature.',breed:'Guppy/molly livebearers fry monthly; betta bubble nest (expert); goldfish egg scatter; polar parrot pair guards eggs/fry. Separate fry or plants cover.',diseases:'Ich/white spot (white dots, flashing — treatment per product/vet guidance, raise temp carefully for tropical); fin rot (dirty water); ammonia poisoning (gasping, red gills — water change, test); swim bladder (overfeeding); dropsy (pinecone scales — urgent, often fatal); columnaris/fungus (cotton patches). Quarantine new fish 2 weeks.',care:'Weekly 25–30% water change, gravel clean, filter rinse in tank water. Light 8–10h/day, off at night. Never tap glass or overcrowd.'},
{n:'Goat',t:'Farm',b:3,life:'10–15 years',house:'Dry raised shed, clean bedding, fenced grazing/browsing area, mineral lick, clean trough.',temp:'Shade/water summer; dry shelter monsoon/winter; kids extra warmth.',diet:'Grass/hay/browse leaves main; concentrate ration by age/production (vet/livestock advice); mineral mix; clean water always. Introduce new feed slowly.',unsafe:'Mouldy feed, poisonous plants, excess grain (bloat/acidosis), salt excess, plastic/rope eating.',breed:'Gestation ~150 days. Deworming, vaccination (PPR, enterotoxemia etc.) and hoof trimming on local vet schedule.',diseases:'PPR (fever, mouth sores, diarrhoea — vaccination, urgent vet); bloat (swollen left flank — emergency); worms (pale eyelids, weight loss); mastitis; foot rot in wet season; pneumonia kids.',care:'Hoof care, clean shed, isolate sick animals, records of vaccination/deworming.'},
{n:'Cat',t:'Small Mammals',b:4,life:'12–18 years',house:'Indoor safe home, litter box, scratching post, high perch, window safety.',temp:'Comfortable room temperature; shade/water summer.',diet:'Complete meat-based cat food; cooked plain chicken/fish occasionally boneless; fresh water; kitten food for kittens. Taurine essential — vegetarian diet is dangerous for cats.',unsafe:'Chocolate, onion, garlic, grapes/raisins, xylitol, alcohol, caffeine, cooked bones, milk in quantity (diarrhoea), raw egg/meat risk.',breed:'Gestation 63–67 days. Spay/neuter and vaccination (rabies, FVRCP) via vet; do not breed casually.',diseases:'Rabies (vaccination essential); panleukopenia (vomiting/diarrhoea kitten — emergency); urinary blockage male (straining no urine — emergency); worms/fleas (vet deworming schedule); ringworm; dental disease.',care:'Halal pet commonly kept; cat is not impure (Abu Dawud 75). Litter hygiene daily, play daily, vet check yearly.'}
];
var INC=[['Budgerigar',18,21],['Cockatiel',18,21],['Lovebird',21,23],['Zebra Finch',12,14],['Java Sparrow',13,15],['Diamond Dove',13,14],['Pigeon',17,19],['Japanese Quail',17,18],['Chicken',21,21],['Duck',28,28],['Muscovy Duck',33,35]];
var SYMPTOMS=[
['Fluffed up, sitting low, eyes closing','Possible: almost any illness, cold, egg binding, infection. Birds hide sickness, so this is serious.','Keep warm, quiet, separate cage, easy food/water near perch.','Urgent vet today — especially if not eating.'],
['Not eating / empty crop','Possible: crop infection, sour crop, poisoning, egg binding, severe illness.','Warmth, do not force-feed, check for toxic food/fumes exposure.','Urgent vet same day.'],
['Wet droppings / diarrhoea','Possible: dirty water/greens, infection, worms, coccidia, diet change, stress.','Clean water, remove suspect food, clean cage, monitor 24h, probiotic only if vet advises.','Vet if >24h, blood, fluffed, or young bird.'],
['Tail bobbing / wheezing / open-beak breathing','Possible: respiratory infection, air sac mites (finches), fumes/smoke, egg binding.','Fresh air away from smoke/coils/sprays, warmth, minimal handling.','Emergency vet now.'],
['Vomiting / regurgitation with head shaking','Possible: crop infection, poisoning, heavy metal, sour crop. Note: gentle regurgitation to mate/toy can be hormonal.','Remove suspect food/metal, warmth, separate.','Urgent vet if repeated or fluffed.'],
['Crusty beak, cere or feet','Possible: scaly face/leg mites.','Isolate, clean cage/perches, do not apply home oils/kerosene.','Vet for safe mite treatment; treat contacts as vet advises.'],
['Feather plucking / bald patches','Possible: boredom, hormones, mites/lice, liver/skin disease, PBFD (parrots).','Enrichment, sleep 10–12h, bath, check diet; isolate if new bird.','Vet if skin red, bleeding, or feather loss spreading.'],
['Straining, sitting on cage floor (hen)','Possible: egg binding — life-threatening.','Warm, quiet, calcium-rich food if eating; do NOT squeeze abdomen or try to pull egg.','Emergency vet immediately.'],
['Twisted neck / circling (pigeon/poultry)','Possible: PMV/Newcastle disease, salmonella, vitamin deficiency, injury.','Isolate strictly, hygiene, protect from falls.','Urgent vet; vaccination review for flock.'],
['Yellow plaques in mouth/throat (pigeon/dove)','Possible: canker (trichomoniasis).','Isolate, clean drinkers daily, do not scrape plaques.','Vet for medicine; treat loft water hygiene.'],
['Sneezing, swollen face/eyes (chicken)','Possible: respiratory disease/CRD, fowl pox, ammonia/dust.','Ventilation, dry litter, isolate.','Vet promptly; flock vaccination review.'],
['Bloody droppings (chicks/quail)','Possible: coccidiosis.','Dry litter, clean water, isolate sick.','Urgent vet/livestock officer same day.'],
['Fish gasping at surface','Possible: low oxygen, ammonia/nitrite, overfeeding, filter failure.','25–30% water change with conditioner, check filter/aeration, stop feeding 24h.','Test water; fish vet/aquarium expert if deaths continue.'],
['White spots on fish','Possible: ich (white spot disease).','Quarantine if possible, follow product instructions exactly, gravel clean.','Expert advice if spreading or fish weak.'],
['Rabbit not eating / no droppings','Possible: GI stasis, dental pain, bloat.','Hay and water available, gentle warmth; do not wait.','Emergency vet same day — rabbits decline fast.'],
['Cat straining, little/no urine','Possible: urinary blockage (especially males).','Do not press bladder.','Emergency vet immediately.'],
['Goat swollen left belly, restless','Possible: bloat from excess green/grain feed.','Keep standing/walking gently, remove feed.','Emergency vet/livestock officer now.']
];
var FOODS=[
['avocado',0,'Toxic to birds (persin) — can kill. Never feed.'],['chocolate',0,'Toxic (theobromine/caffeine). Never.'],['onion',0,'Toxic — damages blood. Never raw or cooked.'],['garlic',0,'Toxic in quantity; avoid completely for birds.'],['salt',0,'Dangerous — kidney damage. No salty snacks.'],['caffeine',0,'Toxic. No tea, coffee or energy drinks.'],['tea',0,'Caffeine — unsafe for birds.'],['coffee',0,'Toxic for birds.'],['alcohol',0,'Toxic. Never.'],['apple seeds',0,'Seeds contain cyanide compounds — remove seeds/core.'],['apple',1,'Safe flesh in small pieces, seeds removed.'],['banana',1,'Safe in moderation.'],['guava',1,'Safe, vitamin-rich; small pieces.'],['papaya',1,'Safe ripe papaya in moderation.'],['mango',1,'Safe ripe flesh small amount; remove pit/skin.'],['orange',2,'Small amount occasionally; acidic — not daily, not for iron-storage prone birds.'],['lemon',2,'Tiny amount in water is not needed; avoid regular feeding.'],['grapes',1,'Safe washed, cut for small birds; moderation (sugar).'],['raisins',2,'Very sugary; rare tiny treat only. Toxic to dogs/cats.'],['coriander',1,'Safe leafy herb (dhonia pata), washed.'],['spinach',2,'Safe occasionally; oxalates bind calcium — not daily.'],['kolmi shak',1,'Water spinach washed well; moderation, clean source.'],['lettuce',1,'Safe washed; low nutrition, avoid iceberg excess.'],['carrot',1,'Safe grated/cooked or raw.'],['corn',1,'Safe cooked or fresh sweet corn in moderation.'],['peas',1,'Safe fresh/frozen thawed.'],['capsicum',1,'Safe, vitamin C rich; seeds okay for parrots.'],['chilli',1,'Birds tolerate chilli heat; fresh chilli safe in moderation.'],['cucumber',1,'Safe, hydrating; moderation (watery droppings).'],['broccoli',1,'Safe raw/cooked plain.'],['cauliflower',1,'Safe plain small amount.'],['potato',2,'Cooked plain only, small amount; raw/green potato toxic.'],['rice',1,'Cooked plain rice small amount; no salt/oil.'],['bread',2,'Not nutritious; rare tiny plain piece only, never main food.'],['egg',1,'Hard-boiled egg/egg food safe, especially breeding/moult; remove after 2 hours.'],['milk',0,'Birds cannot digest lactose well — avoid.'],['cheese',0,'Salty/fatty, lactose — avoid.'],['peanut',2,'Unsalted only, tiny amount; mould risk (aflatoxin) — avoid for small birds.'],['sunflower seed',2,'Fatty treat; limit or obesity/liver disease.'],['millet',1,'Safe staple for small birds; millet spray is a treat.'],['oats',1,'Plain oats safe small amount.'],['moong sprouts',1,'Sprouted moong/chola safe, rinse well, serve fresh.'],['chola',1,'Cooked/sprouted chickpea safe; raw dry beans toxic.'],['raw beans',0,'Raw dry beans toxic (lectins). Cook thoroughly or sprout safely.'],['honey',2,'Sugary; not needed. Never for baby birds.'],['sugar',0,'Avoid added sugar/sweets.'],['fried food',0,'Oily/salty human food — unsafe.'],['mushroom',0,'Avoid — some types toxic, unsafe for birds.'],['rhubarb',0,'Toxic leaves/stalk oxalates. Never.'],['xylitol',0,'Extremely toxic sweetener (gum/candy). Never.'],['coconut',2,'Fresh flesh small amount occasionally; fatty.'],['watermelon',1,'Safe flesh small amount; remove seeds for small birds.'],['pineapple',2,'Small amount occasionally; acidic.'],['strawberry',1,'Safe washed small amount.'],['pomegranate',1,'Safe seeds/flesh, antioxidant-rich.'],['turmeric',2,'Tiny culinary amount in egg food is used by some keepers; not a medicine substitute.'],['ginger',2,'Tiny amount occasionally; not a treatment. Vet for illness.'],['neem',2,'Do not feed neem leaves/oil as medicine; can be toxic in quantity.'],['tulsi',1,'Holy basil leaves washed, small amount safe for many birds.'],['mint',1,'Safe herb small amount washed.'],['basil',1,'Safe herb washed.'],['sweet potato',1,'Cooked plain safe, vitamin A rich.'],['pumpkin',1,'Cooked plain safe; seeds unsalted treat.'],['sesame',2,'Tiny amount; fatty.'],['flaxseed',2,'Small amount; fatty, fresh only.']
];
function stars(b){var s='';for(var i=1;i<=5;i++)s+=i<=b?'★':'☆';return s;}
var grid=document.getElementById('pet-grid'),filters=document.getElementById('pet-filters'),search=document.getElementById('pet-search'),count=document.getElementById('pet-count');
var active='All';
if(grid){
 TYPES.forEach(function(t){var btn=document.createElement('button');btn.type='button';btn.className='pet-chip'+(t==='All'?' on':'');btn.textContent=t;btn.onclick=function(){active=t;filters.querySelectorAll('.pet-chip').forEach(function(c){c.classList.toggle('on',c.textContent===t);});render();};filters.appendChild(btn);});
 function render(){
  var q=(search.value||'').toLowerCase();grid.innerHTML='';var shown=0;
  PETS.forEach(function(p){
   if(active!=='All'&&p.t!==active)return;
   if(q&&(p.n+' '+p.t+' '+p.diet+' '+p.diseases).toLowerCase().indexOf(q)===-1)return;
   shown++;
   var card=document.createElement('article');card.className='card pet-card';
   card.innerHTML='<div class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20c6 0 14-6 15-15-4 1-6 3-7 6l-3-2 1 4c-3 1-5 4-6 7z"/><circle cx="15" cy="8" r=".6" fill="currentColor"/></svg></div>'+
   '<h3>'+esc(p.n)+'</h3><p class="pet-meta">'+esc(p.t)+' • Lifespan: '+esc(p.life)+'<br>Beginner friendly: <span class="pet-stars" aria-label="'+p.b+' out of 5">'+stars(p.b)+'</span></p>'+
   '<details class="pet-details"><summary>Food, diseases &amp; full care</summary><div class="pet-body">'+
   '<h4>Housing</h4><p>'+esc(p.house)+'</p><h4>Temperature (Bangladesh)</h4><p>'+esc(p.temp)+'</p>'+
   '<h4>Full diet chart</h4><p>'+esc(p.diet)+'</p><h4>Unsafe / toxic</h4><p>'+esc(p.unsafe)+'</p>'+
   '<h4>Breeding</h4><p>'+esc(p.breed)+'</p><h4>Common diseases — symptoms &amp; prevention</h4><p>'+esc(p.diseases)+'</p>'+
   '<h4>Care notes</h4><p>'+esc(p.care)+'</p></div></details>';
   grid.appendChild(card);
  });
  count.textContent=shown+' species shown. Always confirm with a vet for illness — no home medicine dosage.';
 }
 search.addEventListener('input',render);render();
}
/* Incubation */
var incSel=document.getElementById('inc-species');
if(incSel){
 INC.forEach(function(s,i){var o=document.createElement('option');o.value=i;o.textContent=s[0]+' ('+(s[1]===s[2]?s[1]+' days':s[1]+'–'+s[2]+' days')+')';incSel.appendChild(o);});
 var d=document.getElementById('inc-date');d.value=new Date().toISOString().slice(0,10);
 document.getElementById('inc-btn').onclick=function(){
  var s=INC[+incSel.value],base=new Date(d.value+'T00:00:00');
  if(isNaN(base)){document.getElementById('inc-result').textContent='Please choose a valid date.';return;}
  function fmt(days){var x=new Date(base);x.setDate(x.getDate()+days);return x.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'});}
  document.getElementById('inc-result').innerHTML='<strong>'+esc(s[0])+'</strong> eggs laid on '+fmt(0)+' should hatch between <strong>'+fmt(s[1])+'</strong> and <strong>'+fmt(s[2])+'</strong>. Keep parents undisturbed with fresh water, soft food and calcium.';
 };
}
/* Symptom checker */
var symSel=document.getElementById('sym-select');
if(symSel){
 var o0=document.createElement('option');o0.value='';o0.textContent='Select a symptom…';symSel.appendChild(o0);
 SYMPTOMS.forEach(function(s,i){var o=document.createElement('option');o.value=i;o.textContent=s[0];symSel.appendChild(o);});
 symSel.onchange=function(){
  var box=document.getElementById('sym-result');if(symSel.value===''){box.innerHTML='';return;}
  var s=SYMPTOMS[+symSel.value];
  box.innerHTML='<p><strong>Possible causes:</strong> '+esc(s[1])+'</p><p><strong>First aid at home:</strong> '+esc(s[2])+'</p><p><strong>When vet is urgent:</strong> '+esc(s[3])+'</p>';
 };
}
/* Food safety */
var foodInput=document.getElementById('food-search');
if(foodInput){
 foodInput.addEventListener('input',function(){
  var q=foodInput.value.trim().toLowerCase(),box=document.getElementById('food-result');
  if(q.length<2){box.innerHTML='';return;}
  var hits=FOODS.filter(function(f){return f[0].indexOf(q)!==-1||q.indexOf(f[0])!==-1;});
  if(!hits.length){box.innerHTML='<p>Not in our list. <strong>When in doubt, do not feed it.</strong> Check with a vet or trusted avian source first.</p>';return;}
  box.innerHTML=hits.map(function(f){
   var label=f[1]===1?'SAFE':(f[1]===2?'CAUTION / MODERATION':'TOXIC — DO NOT FEED');
   var cls=f[1]===1?'food-safe':(f[1]===2?'food-caution':'food-toxic');
   return '<p class="'+cls+'"><strong>'+esc(f[0])+' — '+label+':</strong> '+esc(f[2])+'</p>';
  }).join('');
 });
}
/* Pet AI Assistant — honest rule-based keyword matching (English + Roman Bangla) */
var chatLog=document.getElementById('pet-ai-log'),chatInput=document.getElementById('pet-ai-input');
function petReply(raw){
 var q=' '+String(raw||'').toLowerCase()+' ';
 function has(){for(var i=0;i<arguments.length;i++)if(q.indexOf(arguments[i])!==-1)return true;return false;}
 var sick=has('osustho','sick','ill','rog','disease','diarrhoea','diarrhea','patla paykhana','vomit','bomi','fluffed','fule','not eating','khacche na','khay na','durbol','weak','breathing','shash','wheez','blood','rokto','egg bound','dim atke');
 var species=null;
 PETS.forEach(function(p){var key=p.n.toLowerCase().split(' ')[0].replace(/[^a-z]/g,'');if(key&&q.indexOf(key)!==-1)species=p;});
 if(has('kobutor','pigeon'))species=PETS[6];
 if(has('budgie','bajrigar','bajri'))species=PETS[0];
 if(has('cockatiel','kokatail'))species=PETS[1];
 if(has('lovebird','love bird'))species=PETS[2];
 if(has('finch'))species=PETS[3];
 if(has('quail','koyel'))species=PETS[7];
 if(has('murgi','chicken','hen'))species=PETS[8];
 if(has('hash','duck'))species=PETS[9];
 if(has('khorgosh','rabbit'))species=PETS[10];
 if(has('guinea'))species=PETS[11];
 if(has('mach','fish','guppy','betta','goldfish','aquarium'))species=PETS[12];
 if(has('chagol','goat'))species=PETS[13];
 if(has('biral','cat'))species=PETS[14];
 if(sick){
  var base='I am a rule-based assistant, not a vet. A fluffed, quiet, not-eating bird/pet is an emergency sign: keep it warm, quiet and separate, fresh water and easy food nearby, do not force-feed or give home medicine dosage, and take it to a qualified vet today. ';
  if(species)base+='Common '+species.n+' problems: '+species.diseases+' ';
  base+='Try the Symptom Checker above on this page for first-aid steps.';
  return base;
 }
 if(has('dim','egg','hatch','incubat','baccha','breed','jor','pair')){
  var inc=null;INC.forEach(function(s){if(species&&species.n.toLowerCase().indexOf(s[0].toLowerCase().split(' ')[0])!==-1)inc=s;});
  if(has('kobutor','pigeon'))inc=INC[6];if(has('budgie','bajri'))inc=INC[0];if(has('murgi','chicken'))inc=INC[8];if(has('hash','duck'))inc=INC[9];if(has('quail'))inc=INC[7];
  var r=inc?inc[0]+' eggs hatch in '+(inc[1]===inc[2]?inc[1]:inc[1]+'–'+inc[2])+' days. Use the Egg Incubation Calculator above with the lay date for the exact window. ':'Use the Egg Incubation Calculator above: budgie/cockatiel 18–21 days, pigeon 17–19, lovebird 21–23, finch 12–14, quail 17–18, chicken 21, duck 28. ';
  if(species)r+='Breeding note: '+species.breed;
  return r+' Keep parents undisturbed with calcium (cuttlebone) and soft food.';
 }
 if(has('khabar','food','diet','khawabo','khawano','seed','dana','vegetable','shobji','fruit','fol')){
  if(species)return species.n+' diet: '+species.diet+' Unsafe: '+species.unsafe;
  return 'Tell me the species (budgie, kobutor/pigeon, murgi, mach/fish, khorgosh/rabbit) and I will give its full diet chart. General bird rule: seed/pellets + daily vegetables + cuttlebone; never avocado, chocolate, onion, garlic, salt or caffeine. Check any food in the Food Safety Search above.';
 }
 if(has('avocado','chocolate','onion','peyaj','roshun','garlic','lobon','salt','cha','coffee')){
  return 'Those are toxic/unsafe for birds: avocado, chocolate, onion (peyaj), garlic (roshun), salt (lobon), tea/coffee caffeine — never feed. Use the Food Safety Search above to check any item before feeding.';
 }
 if(has('cage','khacha','house','loft','tank','aquarium size','jaga','space')){
  if(species)return species.n+' housing: '+species.house+' Temperature: '+species.temp;
  return 'Tell me the species and I will give cage/housing size. Bigger and wider is always better; clean water daily and dry, ventilated housing prevent most disease.';
 }
 if(has('winter','shit','summer','gorom','borsha','monsoon','season')){
  return 'Bangladesh seasonal care: Summer/monsoon — shade, airflow, extra clean water, bathing bowl, daily tray cleaning, dry seed, watch fungus/mites. Winter — block cold drafts, cover cage at night, morning sunlight, slightly richer seed. Details are in the Seasonal Care section above.';
 }
 if(has('halal','islam','dog','kukur','wild','shalik','tia','myna','illegal','ain')){
  return 'Islamic guidance: ihsan to animals (Muslim 1955); reward for giving water (Bukhari 2363); never starve/confine cruelly (Bukhari 3318). Cats are commonly kept and not impure (Abu Dawud 75). Many scholars do not permit dogs as indoor pets, except guarding/herding/hunting (Bukhari 5480). Wild native birds like shalik/tia are protected under Bangladesh wildlife law — do not cage, buy or sell wild-caught birds; keep captive-bred pets only.';
 }
 if(has('hand feed','handfeed','syringe','formula')){
  return 'Hand-feeding baby birds is risky (crop burn, sour crop, aspiration) and should only be done by experienced breeders with proper formula. Parent-raised chicks are healthier — do not separate babies early.';
 }
 if(has('deworm','krimi','vaccine','tika','medicine','oshudh','osudh')){
  return 'Deworming, vaccination and medicine must follow a vet/local livestock schedule for the species and age — I will not give dosage. Keep records, quarantine new pets 30 days, and clean housing/water daily; prevention beats treatment.';
 }
 if(species){
  return species.n+' ('+species.t+', lifespan '+species.life+', beginner '+species.b+'/5). Housing: '+species.house+' Diet: '+species.diet+' Diseases to watch: '+species.diseases+' Ask me about its food (khabar), eggs (dim), disease (rog) or cage (khacha) for details.';
 }
 if(has('hello','hi','salam','assalamu')){
  return 'Wa alaikumus salam! Ask me about any pet: try “budgie dim”, “kobutor khabar”, “pakhi osustho”, “murgi vaccine”, or “mach er pani”.';
 }
 return 'I am a rule-based Pet Assistant. Try asking with a species + topic: “budgie khabar”, “kobutor dim”, “cockatiel cage”, “pakhi osustho”, “rabbit diet”, “fish disease”. For complex questions use the full AI links below; for illness, see a vet.';
}
function addMsg(text,who){
 if(!chatLog)return;
 var div=document.createElement('div');div.className='pet-ai-msg '+who;div.textContent=text;chatLog.appendChild(div);chatLog.scrollTop=chatLog.scrollHeight;
}
if(chatLog&&chatInput){
 addMsg('Assalamu alaikum! I am the Pet AI Assistant (rule-based). Ask about food, eggs, disease, cage or care — English or Roman Bangla. Example: “budgie dim koto dine fute?”','bot');
 document.getElementById('pet-ai-send').onclick=function(){var v=chatInput.value.trim();if(!v)return;addMsg(v,'user');chatInput.value='';addMsg(petReply(v),'bot');};
 chatInput.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();document.getElementById('pet-ai-send').click();}});
 document.querySelectorAll('.pet-ai-chip').forEach(function(chip){chip.onclick=function(){addMsg(chip.textContent,'user');addMsg(petReply(chip.textContent),'bot');};});
}
})();
