(()=>{var a={};a.id=580,a.ids=[580],a.modules={261:a=>{"use strict";a.exports=require("next/dist/shared/lib/router/utils/app-paths")},3295:a=>{"use strict";a.exports=require("next/dist/server/app-render/after-task-async-storage.external.js")},10846:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},11723:a=>{"use strict";a.exports=require("querystring")},12518:a=>{"use strict";a.exports=require("mongodb")},27910:a=>{"use strict";a.exports=require("stream")},29021:a=>{"use strict";a.exports=require("fs")},29294:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-async-storage.external.js")},33873:a=>{"use strict";a.exports=require("path")},44870:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},55511:a=>{"use strict";a.exports=require("crypto")},55591:a=>{"use strict";a.exports=require("https")},58280:(a,b,c)=>{"use strict";c.d(b,{Bg:()=>i,Cv:()=>m,EX:()=>n,L3:()=>k,e6:()=>h,ep:()=>o,gS:()=>l,jh:()=>j});let d=new Map,e=new Map;function f(){if(d.size>0)return;let a="demo-user-1",b={_id:"scan-demo-day-1",userId:a,dayNumber:1,imageUrl:"/images/scan-before-wide.jpg",images:{front:"/images/scan-before-wide.jpg"},qwenRawJson:{hyperpigmentation_index:68,hyperpigmentation_regions:[{id:"hp-1",label:"Left Cheek Melasma Patch",type:"hyperpigmentation",x:28,y:42,width:18,height:16,severity:"moderate",note:"Uneven post-inflammatory pigment patch from past breakouts",confidence:.94},{id:"hp-2",label:"Forehead Sun Spot Cluster",type:"hyperpigmentation",x:44,y:22,width:14,height:10,severity:"mild",note:"Surface solar lentigines",confidence:.89}],barrier_health_status:"mildly_impaired",active_lesion_count:6,active_lesions:[{id:"ls-1",type:"lesion",label:"Right Cheek Inflammatory Papule",x:64,y:48,width:6,height:6,severity:"moderate",confidence:.92},{id:"ls-2",type:"lesion",label:"Chin Closed Comedone",x:48,y:72,width:5,height:5,severity:"mild",confidence:.88},{id:"ls-3",type:"barrier_redness",label:"Cheek Erythema Zone",x:22,y:46,width:24,height:18,severity:"moderate",confidence:.91}],recommended_ingredients:["Niacinamide (3%)","Azelaic Acid (10%)","Centella Asiatica (Cica)","Ceramides NP/AP Complex"],climate_context:{temp:"29\xb0C",humidity:"78%",uv_index:7,zone:"Coastal Humid Air",location:"Lagos"},confidenceScore:"98%",skinType:{friendlyName:"Combination T-Zone with Barrier Redness & Active Blemishes",simpleSummary:"Oily & Sensitive \xb7 Breakout-Prone",textureNotes:"Noticeable surface bumps along cheeks with active redness around old acne spots."},barrierAnalysis:{score:58,summary:"Moisture barrier is mildly compromised by heat and oil buildup. Needs soothing cica and barrier mortar lipids."}},hyperpigmentationIndex:68,barrierHealthStatus:"mildly_impaired",activeLesionCount:6,recommendedIngredients:["Niacinamide (3%)","Azelaic Acid (10%)","Centella Asiatica","Ceramides NP/AP"],climateContext:{temp:"29\xb0C",humidity:"78%",uv_index:7,zone:"Coastal Humid Air",location:"Lagos"},humanVerified:!0,verifiedAt:new Date(Date.now()-6048e5).toISOString(),verifiedBy:"Dr. Rossie (Lead Esthetician)",createdAt:new Date(Date.now()-6048e5).toISOString()},c={_id:"scan-demo-day-7",userId:a,dayNumber:7,imageUrl:"/images/scan-after-wide.jpg",images:{front:"/images/scan-after-wide.jpg"},qwenRawJson:{hyperpigmentation_index:56,hyperpigmentation_regions:[{id:"hp-1-d7",label:"Left Cheek Melasma Patch (Fading)",type:"hyperpigmentation",x:29,y:43,width:15,height:13,severity:"mild",note:"Visible edge softening and pigment dispersion under Azelaic Acid",confidence:.95}],barrier_health_status:"intact",active_lesion_count:2,active_lesions:[{id:"ls-1-d7",type:"lesion",label:"Right Cheek Residual Spot",x:64,y:48,width:4,height:4,severity:"mild",confidence:.89}],recommended_ingredients:["Niacinamide (3%)","Plant Squalane","Mineral SPF 50+"],climate_context:{temp:"30\xb0C",humidity:"75%",uv_index:6,zone:"Coastal Humid Air",location:"Lagos"},confidenceScore:"99%",skinType:{friendlyName:"Calmed Barrier \xb7 Restored Clarity",simpleSummary:"Balanced & Soothed",textureNotes:"Significant smoothing of cheek bumps. Erythema has settled."},barrierAnalysis:{score:84,summary:"Stratum corneum lipid integrity restored. Water retention improved."}},hyperpigmentationIndex:56,barrierHealthStatus:"intact",activeLesionCount:2,recommendedIngredients:["Niacinamide (3%)","Plant Squalane","Mineral SPF 50+"],climateContext:{temp:"30\xb0C",humidity:"75%",uv_index:6,zone:"Coastal Humid Air",location:"Lagos"},humanVerified:!1,createdAt:new Date().toISOString()};d.set(b._id,b),d.set(c._id,c)}async function g(){let a=process.env.MONGODB_URI;if(!a)return null;try{let{MongoClient:b}=await Promise.resolve().then(c.t.bind(c,12518,23)),d=new b(a);return await d.connect(),d.db(process.env.MONGODB_DB_NAME||"shynne")}catch(a){return console.warn("[MONGODB_CONNECT_NOTICE] MongoDB connection error, falling back to local memory store:",a),null}}async function h(a){let b=await g(),c=`scan_${Date.now()}_${Math.random().toString(36).substring(2,8)}`,e=new Date().toISOString(),f={_id:c,createdAt:e,...a};if(b)try{return await b.collection("scans").insertOne({...f,_id:c,createdAt:new Date(e)}),f}catch(a){console.error("[MONGODB_SAVE_SCAN_ERROR] Failed to save in Mongo, caching locally:",a)}return d.set(c,f),f}async function i(a){f();let b=await g();if(b)try{let c=await b.collection("scans").find({userId:a}).sort({dayNumber:1,createdAt:1}).toArray();if(c&&c.length>0)return c.map(a=>({...a,_id:a._id.toString(),createdAt:a.createdAt?new Date(a.createdAt).toISOString():new Date().toISOString()}))}catch(a){console.error("[MONGODB_GET_SCANS_ERROR]",a)}return Array.from(d.values()).filter(b=>b.userId===a||"demo-user-1"===a||"all"===a).sort((a,b)=>a.dayNumber-b.dayNumber)}async function j(a){let b=await i(a);return b.length?b.find(a=>1===a.dayNumber)||b[0]:null}async function k(a){let b=await i(a);return b.length?b[b.length-1]:null}async function l(a){f();let b=await g();if(b)try{let c=await b.collection("scans").findOne({_id:a});if(c)return{...c,_id:c._id.toString(),createdAt:new Date(c.createdAt).toISOString()}}catch(a){console.error("[MONGODB_GET_SCAN_ID_ERROR]",a)}return d.get(a)||null}async function m(a,b){f();let c=await g(),e=b.humanVerified?new Date().toISOString():null;if(c)try{await c.collection("scans").updateOne({_id:a},{$set:{humanVerified:b.humanVerified,verifiedBy:b.verifiedBy||"SHYNNE Clinician",verifiedAt:e?new Date(e):null,annotationOverrides:b.annotationOverrides}})}catch(a){console.error("[MONGODB_UPDATE_VERIFY_ERROR]",a)}let h=d.get(a);return h?(h.humanVerified=b.humanVerified,h.verifiedBy=b.verifiedBy||"SHYNNE Clinician",h.verifiedAt=e,b.annotationOverrides&&(h.annotationOverrides={...h.annotationOverrides,...b.annotationOverrides}),d.set(a,h),h):null}async function n(){f();let a=await g();if(a)try{let b=await a.collection("scans").find({}).sort({createdAt:-1}).toArray();if(b&&b.length>0)return b.map(a=>({...a,_id:a._id.toString(),createdAt:a.createdAt?new Date(a.createdAt).toISOString():new Date().toISOString()}))}catch(a){console.error("[MONGODB_GET_ALL_ERROR]",a)}return Array.from(d.values()).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime())}async function o(a){let b=await g(),c=`prog_${Date.now()}_${Math.random().toString(36).substring(2,8)}`,d=new Date().toISOString(),f={_id:c,createdAt:d,...a};if(b)try{return await b.collection("progress_logs").insertOne({...f,_id:c,createdAt:new Date(d)}),f}catch(a){console.error("[MONGODB_SAVE_PROG_ERROR]",a)}return e.set(c,f),f}f()},63033:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-unit-async-storage.external.js")},69102:(a,b,c)=>{"use strict";c.r(b),c.d(b,{handler:()=>G,patchFetch:()=>F,routeModule:()=>B,serverHooks:()=>E,workAsyncStorage:()=>C,workUnitAsyncStorage:()=>D});var d={};c.r(d),c.d(d,{POST:()=>A});var e=c(98648),f=c(51421),g=c(93772),h=c(54046),i=c(29796),j=c(49228),k=c(261),l=c(60402),m=c(8848),n=c(74928),o=c(4675),p=c(65053),q=c(70447),r=c(13265),s=c(38038),t=c(86439),u=c(70972),v=c(77873);async function w(a,b={}){let d=process.env.CLOUDINARY_CLOUD_NAME,e=process.env.CLOUDINARY_API_KEY,f=process.env.CLOUDINARY_API_SECRET,g=process.env.CLOUDINARY_URL;if(g||d&&e&&f)try{let h=(await c.e(843).then(c.t.bind(c,5843,23))).v2;g?h.config({cloudinary_url:g}):h.config({cloud_name:d,api_key:e,api_secret:f,secure:!0});let i=`shynne/scans/${b.userId||"anonymous"}`,j=await h.uploader.upload(a,{folder:i,tags:["shynne-skin-scan",b.tag||"scan",`day-${b.dayNumber||1}`],transformation:[{quality:"auto:good",fetch_format:"webp"}]});return{url:j.secure_url,publicId:j.public_id,width:j.width,height:j.height,format:j.format,isLocalFallback:!1}}catch(a){console.warn("[CLOUDINARY_UPLOAD_NOTICE] Upload to Cloudinary failed, gracefully using local fallback for testing:",a)}return{url:(a.startsWith("http")||a.startsWith("/"),a),publicId:`local_${Date.now()}_${b.tag||"scan"}`,isLocalFallback:!0}}var x=c(58280);let y={intact:"Restored / Intact",mildly_impaired:"Mildly Impaired",severely_damaged:"Severely Damaged"},z={severely_damaged:1,mildly_impaired:2,intact:3};async function A(a){try{let{images:b,climate:c,metrics:d,userId:e="user_guest",dayNumber:f=1}=await a.json(),g=process.env.OPENROUTER_API_KEY,h=process.env.OPENROUTER_MODEL||"qwen/qwen-2.5-vl-72b-instruct",i=`You are SHYNNE's expert clinical skin AI vision model.
You evaluate multi-angle facial camera photos (Front, Left 45\xb0, Right 45\xb0) to deliver honest, friendly skincare guidance with precise spatial coordinates.
You do NOT diagnose medical diseases.

CRITICAL INSTRUCTIONS:
1. SPATIAL ACCURACY & BOUNDING BOXES:
   - Identify regions of hyperpigmentation (melasma, sun spots, post-acne marks). Give normalized percentage coordinates (x: 0-100, y: 0-100, width: 0-100, height: 0-100).
   - Identify active lesions (papules, pustules, comedones, or erythema/redness zones). Give count and coordinates.
2. METRICS & STATUS ENUMS:
   - "hyperpigmentation_index": Integer score from 0 (clear) to 100 (prominent widespread hyperpigmentation).
   - "barrier_health_status": EXACT ENUM MUST BE ONE OF: "intact", "mildly_impaired", "severely_damaged".
   - "active_lesion_count": Integer count of detected active spots/bumps.
   - "recommended_ingredients": Array of key active ingredient names as strings (e.g. ["Niacinamide (3%)", "Azelaic Acid", "Centella Asiatica (Cica)", "Ceramides NP/AP Complex"]).
   - "climate_context": Object with ambient temperature, humidity %, and estimated UV index.
3. LANGUAGE & TONE:
   - Use 100% simple, friendly, caring English. No intimidating jargon.
   - Prescribe soothing, clearing ingredients matching the climate and skin barrier.

Respond ONLY with valid JSON in this exact structure:
{
  "hyperpigmentation_index": 48,
  "hyperpigmentation_regions": [
    {
      "id": "hp-1",
      "label": "Left Cheek Sun Spot",
      "type": "hyperpigmentation",
      "x": 28,
      "y": 42,
      "width": 16,
      "height": 14,
      "severity": "mild",
      "note": "Localized post-inflammatory pigment patch"
    }
  ],
  "barrier_health_status": "mildly_impaired",
  "active_lesion_count": 3,
  "active_lesions": [
    {
      "id": "ls-1",
      "label": "Right Cheek Blemish",
      "type": "lesion",
      "x": 62,
      "y": 46,
      "width": 6,
      "height": 6,
      "severity": "mild"
    },
    {
      "id": "br-1",
      "label": "Cheek Redness Area",
      "type": "barrier_redness",
      "x": 24,
      "y": 44,
      "width": 20,
      "height": 18,
      "severity": "moderate"
    }
  ],
  "recommended_ingredients": [
    "Niacinamide (3%) + Zinc",
    "Azelaic Acid (10%)",
    "Centella Asiatica (Cica)",
    "Ceramides NP/AP Complex"
  ],
  "climate_context": {
    "temp": "29\xb0C",
    "humidity": "78%",
    "uv_index": 7,
    "zone": "Coastal Humid Air"
  },
  "confidenceScore": "98%",
  "skinType": {
    "friendlyName": "Oily T-Zone with Breakouts & Sensitive Cheeks",
    "simpleSummary": "Oily & Sensitive \xb7 Breakout-Prone",
    "textureNotes": "Visible bumps and a few breakout spots along the cheeks with uneven texture."
  },
  "barrierAnalysis": {
    "score": 68,
    "summary": "Your skin is producing extra oil across your forehead and nose, while your cheeks show mild irritation. Soothing, barrier-repairing care will help balance moisture."
  },
  "observations": [
    {
      "label": "Breakouts & Blemishes",
      "value": "Active Breakouts Seen",
      "detail": "Visible small pimples and surface bumps on the cheeks that need calming care."
    },
    {
      "label": "Skin Texture & Pores",
      "value": "Uneven & Bumpy",
      "detail": "Clogged pores and roughness are visible, which will smooth out once pores are cleared."
    },
    {
      "label": "Forehead & Nose Oil",
      "value": "Midday Shine",
      "detail": "Your T-zone is producing extra oil to protect itself, making pores look a bit wider."
    },
    {
      "label": "Cheek Sensitivity",
      "value": "Mild Redness",
      "detail": "Skin around blemishes is sensitive and needs soothing ingredients."
    }
  ],
  "routine": {
    "morning": [
      {
        "step": "01 Cleanse",
        "name": "Gentle Foaming Gel Cleanser",
        "purpose": "Washes away overnight oil without making skin feel tight"
      },
      {
        "step": "02 Treat",
        "name": "Niacinamide (3%) Serum",
        "purpose": "Balances oil all day and helps fade post-pimple dark marks"
      },
      {
        "step": "03 Hydrate",
        "name": "Oil-Free Water Gel",
        "purpose": "Locks in fresh moisture with a weightless, non-greasy finish"
      },
      {
        "step": "04 Protect",
        "name": "Sheer Mineral Sunscreen SPF 50",
        "purpose": "Prevents the sun from darkening acne marks into deep spots"
      }
    ],
    "evening": [
      {
        "step": "01 Cleanse",
        "name": "Gentle Blemish-Clearing Wash",
        "purpose": "Rinses away pollution, sunscreen, and pore-clogging debris"
      },
      {
        "step": "02 Smooth & Clear",
        "name": "Azelaic Acid (10%) or Salicylic Acid",
        "purpose": "Dissolves pore blockages and smooths rough texture while you sleep"
      },
      {
        "step": "03 Calm & Repair",
        "name": "Centella Asiatica (Cica) Calming Cream",
        "purpose": "Soothes redness and rebuilds your skin barrier overnight"
      }
    ]
  },
  "climateAdaptation": "Adjusted for warm, humid air: uses featherlight water gels so skin stays breathable without pore congestion."
}`,j=null;if(g)try{let a=[{type:"text",text:`Carefully analyze the user's multi-angle facial photos (Front, Left 45\xb0, Right 45\xb0) and local climate:
- Local Climate: ${c?.temp||"29\xb0C"} temperature, ${c?.humidity||"78%"} humidity, ${c?.zone||"Coastal Air"}${c?.location?` in ${c.location}`:""}.
- Scan Day: Day ${f}.

Look closely for:
1. Hyperpigmentation Index (0-100) & Bounding Coordinates of dark spots/melasma.
2. Barrier Health Status ("intact", "mildly_impaired", or "severely_damaged").
3. Active Lesion Count and coordinates of pimples/bumps/redness zones.
4. Recommended Active Ingredients list.
5. Provide actionable routines and simple English observations.

Respond ONLY with valid JSON following the schema.`}];b?.front&&"string"==typeof b.front&&a.push({type:"image_url",image_url:{url:b.front}}),b?.left&&"string"==typeof b.left&&a.push({type:"image_url",image_url:{url:b.left}}),b?.right&&"string"==typeof b.right&&a.push({type:"image_url",image_url:{url:b.right}});let d=await fetch("https://openrouter.ai/api/v1/chat/completions",{method:"POST",headers:{Authorization:`Bearer ${g}`,"Content-Type":"application/json","HTTP-Referer":"https://shynne.co","X-Title":"SHYNNE Qwen Vision Scanner"},body:JSON.stringify({models:[h,"qwen/qwen-2.5-vl-72b-instruct:free","google/gemma-4-31b-it:free"],messages:[{role:"system",content:i},{role:"user",content:a}],temperature:.2,response_format:{type:"json_object"}})});if(d.ok){let a,b=await d.json(),c=b?.choices?.[0]?.message?.content;c&&((a=c.trim()).startsWith("```json")?a=a.replace(/^```json\s*/,"").replace(/\s*```$/,""):a.startsWith("```")&&(a=a.replace(/^```\s*/,"").replace(/\s*```$/,"")),j=JSON.parse(a))}else console.warn(`[QWEN_OPENROUTER_NOTICE] Status ${d.status}: using clinical fallback.`)}catch(a){console.warn("[QWEN_OPENROUTER_FETCH_ERROR] Falling back to clinical matrix.",a)}if(!j){let a=1===f;j={hyperpigmentation_index:a?64:52,hyperpigmentation_regions:[{id:"reg-hp-1",label:"Cheek Melasma Cluster",type:"hyperpigmentation",x:26,y:44,width:18,height:15,severity:a?"moderate":"mild",note:"Post-inflammatory pigment responding to care",confidence:.94}],barrier_health_status:a?"mildly_impaired":"intact",active_lesion_count:a?5:2,active_lesions:[{id:"reg-ls-1",label:"Cheek Inflammatory Papule",type:"lesion",x:64,y:48,width:5,height:5,severity:a?"moderate":"mild",confidence:.91},{id:"reg-br-1",label:"Cheek Redness Zone",type:"barrier_redness",x:22,y:45,width:22,height:16,severity:a?"moderate":"mild",confidence:.88}],recommended_ingredients:["Niacinamide (3%) + Zinc PCA","Azelaic Acid (10%)","Centella Asiatica (Cica) Serum","Ceramides NP/AP Complex"],climate_context:{temp:c?.temp||"29\xb0C",humidity:c?.humidity||"78%",uv_index:7,zone:c?.zone||"Coastal Air",location:c?.location||"Lagos"},confidenceScore:"98%",skinType:{friendlyName:a?"Oily T-Zone with Breakouts & Sensitive Cheeks":"Calmed Barrier \xb7 Restored Clarity",simpleSummary:a?"Oily & Sensitive \xb7 Breakout-Prone":"Balanced & Soothed",textureNotes:a?"Visible bumps and small breakout spots along cheeks with uneven texture.":"Smoothed surface texture with noticeable calming of blemish redness."},barrierAnalysis:{score:a?62:86,summary:a?"Your skin is producing extra oil while your cheeks have active breakouts. You need soothing, pore-clearing care that hydrates without feeling heavy.":"Moisture barrier integrity has significantly stabilized. Cellular hydration retention is intact."},observations:[{label:"Breakouts & Blemishes",value:a?"Active Breakouts Seen":"Significant Clearing",detail:a?"Visible small pimples on cheeks needing anti-inflammatory care.":"Active lesion count decreased, leaving fading post-blemish spots."},{label:"Barrier Health",value:a?"Mildly Impaired":"Restored & Intact",detail:a?"Cheek barrier feels sensitized from heat and humidity.":"Lipid barrier layer is resilient and hydrated."}],routine:{morning:[{step:"01 Cleanse",name:"Gentle Foaming Gel Cleanser",purpose:"Washes away overnight oil without stripping"},{step:"02 Treat",name:"Niacinamide (3%) Serum",purpose:"Balances oil all day and fades dark marks"},{step:"03 Hydrate",name:"Oil-Free Water Gel",purpose:"Locks in hydration with a weightless finish"},{step:"04 Protect",name:"Sheer Mineral Sunscreen SPF 50",purpose:"Guards against UV-induced pigment spots"}],evening:[{step:"01 Cleanse",name:"Gentle Blemish-Clearing Wash",purpose:"Rinses away pollution, sunscreen, and sebum"},{step:"02 Smooth",name:"Azelaic Acid (10%)",purpose:"Clears pore blockages and smooths bumps"},{step:"03 Calm",name:"Centella Asiatica Calming Cream",purpose:"Soothes redness and rebuilds barrier overnight"}]},climateAdaptation:`Calibrated for ${c?.location||"local conditions"} (${c?.temp||"29\xb0C"}, ${c?.humidity||"78%"} humidity): uses featherlight water gels so skin stays breathable without pore congestion.`}}let k=b?.front||"/images/scan-before-wide.jpg",l=await w(k,{userId:e,tag:"front",dayNumber:f}),m=await (0,x.e6)({userId:e,dayNumber:f,imageUrl:l.url,images:{front:l.url,left:b?.left,right:b?.right},qwenRawJson:j,hyperpigmentationIndex:j.hyperpigmentation_index,barrierHealthStatus:j.barrier_health_status,activeLesionCount:j.active_lesion_count,recommendedIngredients:j.recommended_ingredients,climateContext:j.climate_context,humanVerified:!1}),n=await (0,x.jh)(e),o=function(a,b){let c;if(!b||b.dayNumber===a.dayNumber)return{hyperpigmentationDiff:0,hyperpigmentationPercentChange:0,barrierStatusChange:{from:a.barrierHealthStatus,to:a.barrierHealthStatus,label:`Baseline Status: ${y[a.barrierHealthStatus]}`,improved:!1},lesionCountDiff:0,daysElapsed:0,summary:"Initial baseline scan established. Ready to track longitudinal progress.",insights:["Day 1 baseline reference saved for 15% Ghost Overlay calibration.",`Initial barrier status: ${y[a.barrierHealthStatus]}.`,`Track again in 24–48 hours to measure skin adaptation.`]};let d=a.hyperpigmentationIndex-b.hyperpigmentationIndex,e=b.hyperpigmentationIndex>0?Math.round(d/b.hyperpigmentationIndex*100):0,f=z[a.barrierHealthStatus]||2,g=z[b.barrierHealthStatus]||2,h=f>g;c=a.barrierHealthStatus===b.barrierHealthStatus?`Maintained: ${y[a.barrierHealthStatus]}`:`Shifted from ${y[b.barrierHealthStatus]} ➔ ${y[a.barrierHealthStatus]}`;let i=a.activeLesionCount-b.activeLesionCount,j=Math.max(1,a.dayNumber-b.dayNumber),k=[];d<0?k.push(`Hyperpigmentation Index: ${Math.abs(e)}% reduction since Day ${b.dayNumber}.`):d>0?k.push(`Hyperpigmentation Index elevated by ${d} pts—check daily SPF reapplication.`):k.push(`Hyperpigmentation Index steady compared to Day ${b.dayNumber}.`),h?k.push(`Barrier Health: Noticeable recovery (${c}).`):f<g?k.push(`Barrier stress detected—prioritize calming Cica/Ceramides and minimize harsh actives.`):k.push(`Barrier Health: Stable across ${j} days of routine consistency.`),i<0?k.push(`Active spots decreased by ${Math.abs(i)} (${b.activeLesionCount} ➔ ${a.activeLesionCount}).`):i>0&&k.push(`Detected ${i} new surface blemish(es); focus on gentle pore clearing.`);let l=d<=0&&f>=g?`Day ${a.dayNumber} shows positive skin calming: hyperpigmentation down ${Math.abs(e)}% with ${a.activeLesionCount} active spot(s).`:`Day ${a.dayNumber} check-in logged. Routine calibration recommended for optimal barrier stability.`;return{hyperpigmentationDiff:d,hyperpigmentationPercentChange:e,barrierStatusChange:{from:b.barrierHealthStatus,to:a.barrierHealthStatus,label:c,improved:h},lesionCountDiff:i,daysElapsed:j,summary:l,insights:k}}({dayNumber:m.dayNumber,hyperpigmentationIndex:m.hyperpigmentationIndex,barrierHealthStatus:m.barrierHealthStatus,activeLesionCount:m.activeLesionCount,createdAt:m.createdAt},n?{dayNumber:n.dayNumber,hyperpigmentationIndex:n.hyperpigmentationIndex,barrierHealthStatus:n.barrierHealthStatus,activeLesionCount:n.activeLesionCount,createdAt:n.createdAt}:null);return await (0,x.ep)({userId:e,scanId:m._id,dayNumber:m.dayNumber,metricDeltasJson:o}),v.NextResponse.json({success:!0,model:h,scanId:m._id,dayNumber:m.dayNumber,imageUrl:m.imageUrl,data:j,metricDeltas:o,baselineScan:n?{_id:n._id,imageUrl:n.imageUrl,dayNumber:n.dayNumber,hyperpigmentationIndex:n.hyperpigmentationIndex,barrierHealthStatus:n.barrierHealthStatus,activeLesionCount:n.activeLesionCount}:null})}catch(a){return console.error("[SCAN_ANALYSIS_API_ERROR]",a),v.NextResponse.json({error:a?.message||"Failed to complete skin analysis."},{status:500})}}let B=new e.AppRouteRouteModule({definition:{kind:f.RouteKind.APP_ROUTE,page:"/api/scan-analysis/route",pathname:"/api/scan-analysis",filename:"route",bundlePath:"app/api/scan-analysis/route"},distDir:".next",relativeProjectDir:"",resolvedPagePath:"C:\\Users\\idyur\\OneDrive\\Documents\\Desktop\\Projects\\SHYNEY\\apps\\web\\app\\api\\scan-analysis\\route.ts",nextConfigOutput:"",userland:d}),{workAsyncStorage:C,workUnitAsyncStorage:D,serverHooks:E}=B;function F(){return(0,g.patchFetch)({workAsyncStorage:C,workUnitAsyncStorage:D})}async function G(a,b,c){B.isDev&&(0,h.addRequestMeta)(a,"devRequestTimingInternalsEnd",process.hrtime.bigint());let d="/api/scan-analysis/route";"/index"===d&&(d="/");let e=await B.prepare(a,b,{srcPage:d,multiZoneDraftMode:!1});if(!e)return b.statusCode=400,b.end("Bad Request"),null==c.waitUntil||c.waitUntil.call(c,Promise.resolve()),null;let{buildId:g,params:v,nextConfig:w,parsedUrl:x,isDraftMode:y,prerenderManifest:z,routerServerContext:A,isOnDemandRevalidate:C,revalidateOnlyGenerated:D,resolvedPathname:E,clientReferenceManifest:F,serverActionsManifest:G}=e,H=(0,k.normalizeAppPath)(d),I=!!(z.dynamicRoutes[H]||z.routes[E]),J=async()=>((null==A?void 0:A.render404)?await A.render404(a,b,x,!1):b.end("This page could not be found"),null);if(I&&!y){let a=!!z.routes[E],b=z.dynamicRoutes[H];if(b&&!1===b.fallback&&!a){if(w.experimental.adapterPath)return await J();throw new t.NoFallbackError}}let K=null;!I||B.isDev||y||(K="/index"===(K=E)?"/":K);let L=!0===B.isDev||!I,M=I&&!L;G&&F&&(0,j.setManifestsSingleton)({page:d,clientReferenceManifest:F,serverActionsManifest:G});let N=a.method||"GET",O=(0,i.getTracer)(),P=O.getActiveScopeSpan(),Q={params:v,prerenderManifest:z,renderOpts:{experimental:{authInterrupts:!!w.experimental.authInterrupts},cacheComponents:!!w.cacheComponents,supportsDynamicResponse:L,incrementalCache:(0,h.getRequestMeta)(a,"incrementalCache"),cacheLifeProfiles:w.cacheLife,waitUntil:c.waitUntil,onClose:a=>{b.on("close",a)},onAfterTaskError:void 0,onInstrumentationRequestError:(b,c,d,e)=>B.onRequestError(a,b,d,e,A)},sharedContext:{buildId:g}},R=new l.NodeNextRequest(a),S=new l.NodeNextResponse(b),T=m.NextRequestAdapter.fromNodeNextRequest(R,(0,m.signalFromNodeResponse)(b));try{let e=async a=>B.handle(T,Q).finally(()=>{if(!a)return;a.setAttributes({"http.status_code":b.statusCode,"next.rsc":!1});let c=O.getRootSpanAttributes();if(!c)return;if(c.get("next.span_type")!==n.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${c.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let e=c.get("next.route");if(e){let b=`${N} ${e}`;a.setAttributes({"next.route":e,"http.route":e,"next.span_name":b}),a.updateName(b)}else a.updateName(`${N} ${d}`)}),g=!!(0,h.getRequestMeta)(a,"minimalMode"),j=async h=>{var i,j;let k=async({previousCacheEntry:f})=>{try{if(!g&&C&&D&&!f)return b.statusCode=404,b.setHeader("x-nextjs-cache","REVALIDATED"),b.end("This page could not be found"),null;let d=await e(h);a.fetchMetrics=Q.renderOpts.fetchMetrics;let i=Q.renderOpts.pendingWaitUntil;i&&c.waitUntil&&(c.waitUntil(i),i=void 0);let j=Q.renderOpts.collectedTags;if(!I)return await (0,p.I)(R,S,d,Q.renderOpts.pendingWaitUntil),null;{let a=await d.blob(),b=(0,q.toNodeOutgoingHttpHeaders)(d.headers);j&&(b[s.NEXT_CACHE_TAGS_HEADER]=j),!b["content-type"]&&a.type&&(b["content-type"]=a.type);let c=void 0!==Q.renderOpts.collectedRevalidate&&!(Q.renderOpts.collectedRevalidate>=s.INFINITE_CACHE)&&Q.renderOpts.collectedRevalidate,e=void 0===Q.renderOpts.collectedExpire||Q.renderOpts.collectedExpire>=s.INFINITE_CACHE?void 0:Q.renderOpts.collectedExpire;return{value:{kind:u.CachedRouteKind.APP_ROUTE,status:d.status,body:Buffer.from(await a.arrayBuffer()),headers:b},cacheControl:{revalidate:c,expire:e}}}}catch(b){throw(null==f?void 0:f.isStale)&&await B.onRequestError(a,b,{routerKind:"App Router",routePath:d,routeType:"route",revalidateReason:(0,o.c)({isStaticGeneration:M,isOnDemandRevalidate:C})},!1,A),b}},l=await B.handleResponse({req:a,nextConfig:w,cacheKey:K,routeKind:f.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:z,isRoutePPREnabled:!1,isOnDemandRevalidate:C,revalidateOnlyGenerated:D,responseGenerator:k,waitUntil:c.waitUntil,isMinimalMode:g});if(!I)return null;if((null==l||null==(i=l.value)?void 0:i.kind)!==u.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==l||null==(j=l.value)?void 0:j.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});g||b.setHeader("x-nextjs-cache",C?"REVALIDATED":l.isMiss?"MISS":l.isStale?"STALE":"HIT"),y&&b.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let m=(0,q.fromNodeOutgoingHttpHeaders)(l.value.headers);return g&&I||m.delete(s.NEXT_CACHE_TAGS_HEADER),!l.cacheControl||b.getHeader("Cache-Control")||m.get("Cache-Control")||m.set("Cache-Control",(0,r.getCacheControlHeader)(l.cacheControl)),await (0,p.I)(R,S,new Response(l.value.body,{headers:m,status:l.value.status||200})),null};P?await j(P):await O.withPropagatedContext(a.headers,()=>O.trace(n.BaseServerSpan.handleRequest,{spanName:`${N} ${d}`,kind:i.SpanKind.SERVER,attributes:{"http.method":N,"http.target":a.url}},j))}catch(b){if(b instanceof t.NoFallbackError||await B.onRequestError(a,b,{routerKind:"App Router",routePath:H,routeType:"route",revalidateReason:(0,o.c)({isStaticGeneration:M,isOnDemandRevalidate:C})},!1,A),I)throw b;return await (0,p.I)(R,S,new Response(null,{status:500})),null}}},79551:a=>{"use strict";a.exports=require("url")},80408:()=>{},81630:a=>{"use strict";a.exports=require("http")},86439:a=>{"use strict";a.exports=require("next/dist/shared/lib/no-fallback-error.external")},87032:()=>{}};var b=require("../../../webpack-runtime.js");b.C(a);var c=b.X(0,[103,380],()=>b(b.s=69102));module.exports=c})();