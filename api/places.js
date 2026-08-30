export default async function handler(req,res){
  if(req.method!=="GET") return res.status(405).json({error:"Method not allowed"});
  const {lat,lng,type="all",radius="25000"}=req.query;
  const la=Number(lat),lo=Number(lng),ra=Math.min(Math.max(Number(radius)||25000,1000),50000);
  if(!Number.isFinite(la)||!Number.isFinite(lo)) return res.status(400).json({error:"lat and lng are required"});
  const filters={hospital:'nwr["amenity"="hospital"]',clinic:'nwr["amenity"="clinic"]',veterinary:'nwr["amenity"="veterinary"]',pharmacy:'nwr["amenity"="pharmacy"]',diagnostic:'nwr["healthcare"="laboratory"]',blood:'nwr["healthcare"="blood_bank"]'};
  const chosen=type==='all'?Object.values(filters):[filters[type]].filter(Boolean);
  const query=`[out:json][timeout:20];(${chosen.map(f=>`${f}(around:${ra},${la},${lo});`).join("")});out center tags;`;
  try{
    const r=await fetch("https://overpass-api.de/api/interpreter",{method:"POST",headers:{"Content-Type":"text/plain"},body:query});
    if(!r.ok) return res.status(502).json({error:"Map data provider unavailable"});
    const data=await r.json();
    const out=(data.elements||[]).map(e=>{const t=e.tags||{},lat2=e.lat??e.center?.lat,lng2=e.lon??e.center?.lon;return{id:e.id,type:classify(t),name:t.name||t["name:en"]||"Unnamed facility",lat:lat2,lng:lng2,phone:t.phone||t["contact:phone"]||"",website:t.website||t["contact:website"]||"",address:[t["addr:housenumber"],t["addr:street"],t["addr:city"]].filter(Boolean).join(" ")||t["addr:full"]||"",emergency:t.emergency==="yes"||t.amenity==="hospital",specialty:t.healthcare_speciality||t["healthcare:speciality"]||""}}).filter(x=>x.lat&&x.lng&&x.name!=="Unnamed facility");
    return res.status(200).json({results:out});
  }catch(e){return res.status(500).json({error:"Could not load nearby facilities"});}
}
function classify(t){if(t.amenity==='hospital')return'hospital';if(t.amenity==='clinic')return'clinic';if(t.amenity==='veterinary')return'veterinary';if(t.amenity==='pharmacy')return'pharmacy';if(t.healthcare==='blood_bank')return'blood';if(t.healthcare==='laboratory')return'diagnostic';return'other'}
