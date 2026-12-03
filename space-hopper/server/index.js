import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const app=express(),port=process.env.PORT||3001,dir=path.dirname(fileURLToPath(import.meta.url)),dbFile=path.join(dir,"data.json"),sessions=new Map();
app.use(cors({origin:process.env.CORS_ORIGIN || false}));app.use(express.json({limit:"20kb"}));
async function read(){try{return JSON.parse(await fs.readFile(dbFile,"utf8"))}catch{return {scores:[]}}}
async function write(d){await fs.writeFile(dbFile+".tmp",JSON.stringify(d));await fs.rename(dbFile+".tmp",dbFile)}
app.get("/health",(q,s)=>s.json({ok:true,service:"space-hopper"}));
app.post("/api/game/session",(q,s)=>{let levelId=Number(q.body?.levelId);if(![1,2,3].includes(levelId))return s.status(400).json({error:"invalid_level"});let sessionId=crypto.randomUUID();sessions.set(sessionId,{levelId,started:Date.now(),used:false,maxCrystals:[0,12,10,11][levelId]});s.json({sessionId})});
app.post("/api/game/submit",async(q,s)=>{let {sessionId,levelId,duration,crystals,score}=q.body||{},x=sessions.get(sessionId);if(!x||x.used||Number(levelId)!==x.levelId)return s.status(400).json({error:"invalid_session"});if(!Number.isInteger(crystals)||crystals<0||crystals>x.maxCrystals||!Number.isInteger(score)||score<100||score>x.maxCrystals*10+200||!Number.isFinite(duration)||duration<8||Date.now()-x.started<8000)return s.status(400).json({error:"invalid_score"});x.used=true;sessions.delete(sessionId);let d=await read(),nickname="خرگوش "+crypto.randomInt(100,999);d.scores.push({nickname,score,levelId:x.levelId,crystals,createdAt:new Date().toISOString()});await write(d);s.json({accepted:true,score,nickname})});
app.get("/api/leaderboard",async(q,s)=>{let d=await read();d.scores.sort((a,b)=>b.score-a.score);s.json({entries:d.scores.slice(0,10)})});
app.use(express.static(path.resolve(dir,"../dist")));app.get("*",(q,s,n)=>s.sendFile(path.resolve(dir,"../dist/index.html"),e=>e&&n(e)));
app.listen(port,"0.0.0.0",()=>console.log("Space Hopper listening on "+port));