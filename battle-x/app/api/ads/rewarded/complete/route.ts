import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { prisma } from '@/lib/prisma';
// Configure the ad network's server-to-server callback to send this exact JSON body and HMAC-SHA256 signature.
export async function POST(req:Request){
 const key=process.env.AD_REWARD_WEBHOOK_SECRET; if(!key)return NextResponse.json({error:'Reward callback not configured'},{status:503});
 const raw=await req.text(); const sig=req.headers.get('x-battlex-signature')??'';
 const expected=createHmac('sha256',key).update(raw).digest('hex'); const a=Buffer.from(sig,'hex'),b=Buffer.from(expected,'hex');
 if(a.length!==b.length||!timingSafeEqual(a,b))return NextResponse.json({error:'Invalid signature'},{status:401});
 const body=JSON.parse(raw); const userId=String(body.userId??''),eventId=String(body.eventId??'');
 if(!userId||!eventId||body.completed!==true)return NextResponse.json({error:'Invalid completion event'},{status:400});
 try{
  await prisma.$transaction(async db=>{
   await db.adReward.create({data:{userId,provider:String(body.provider??'AD_NETWORK'),eventId,rewardCoins:25,status:'VERIFIED'}});
   await db.user.update({where:{id:userId},data:{coins:{increment:25}}});
  });
  return NextResponse.json({rewarded:true,coins:25});
 }catch{return NextResponse.json({error:'Event already processed or player not found'},{status:409});}
}
