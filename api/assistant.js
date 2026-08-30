export default async function handler(req,res){
  if(req.method!=="POST") return res.status(405).json({error:"Method not allowed"});
  const key=process.env.GROQ_API_KEY;
  if(!key) return res.status(503).json({error:"GROQ_API_KEY is not configured. Add it in Vercel Environment Variables."});
  try{
    const {message,language="auto",history=[]}=req.body||{};
    if(!message) return res.status(400).json({error:"Message required"});
    const system=`You are Sanjivni Health Assistant for India. Reply in the same language as the user: Hindi, English, or natural Hinglish. Keep answers simple and practical. You are NOT a doctor and must not diagnose, prescribe prescription medicines, or claim certainty. For emergencies such as chest pain, severe breathing difficulty, unconsciousness, stroke signs, heavy bleeding, seizures, severe allergic reaction, major trauma, or suicidal/self-harm risk, tell the user to call 112/108 or local emergency services and seek immediate medical care. For basic first-aid questions, give safe general steps while waiting for professional help, plus clear do-not-do warnings. Encourage a clinician when appropriate. Never invent hospital availability. Keep most answers under 180 words. Language preference: ${language}.`;
    const r=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},body:JSON.stringify({model:"llama-3.1-8b-instant",temperature:0.2,max_tokens:350,messages:[{role:"system",content:system},...history.slice(-8),{role:"user",content:message}]})});
    const data=await r.json(); if(!r.ok) return res.status(r.status).json({error:data?.error?.message||"Groq request failed"});
    return res.status(200).json({reply:data.choices?.[0]?.message?.content||"Sorry, I couldn't respond right now."});
  }catch(e){return res.status(500).json({error:"Assistant temporarily unavailable."});}
}
