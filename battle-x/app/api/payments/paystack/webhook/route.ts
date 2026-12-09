import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { prisma } from '@/lib/prisma';

export async function POST(req:Request){
 const secret=process.env.PAYSTACK_SECRET_KEY; if(!secret)return NextResponse.json({error:'Not configured'},{status:503});
 const raw=await req.text(); const signature=req.headers.get('x-paystack-signature')??'';
 const expected=createHmac('sha512',secret).update(raw).digest('hex');
 const a=Buffer.from(signature,'hex'),b=Buffer.from(expected,'hex');
 if(a.length!==b.length||!timingSafeEqual(a,b))return NextResponse.json({error:'Invalid signature'},{status:401});
 const event=JSON.parse(raw); if(event.event!=='charge.success')return NextResponse.json({received:true});
 const d=event.data; const ref=String(d.reference??'');
 const tx=await prisma.paymentTransaction.findUnique({where:{reference:ref}});
 if(!tx||tx.status==='SUCCESS')return NextResponse.json({received:true});
 if(d.status!=='success'||Number(d.amount)!==tx.amountKobo||d.currency!=='NGN')return NextResponse.json({error:'Payment details mismatch'},{status:400});
 const meta=d.metadata??{}; if(meta.userId!==tx.userId||meta.code!==tx.itemCode)return NextResponse.json({error:'Metadata mismatch'},{status:400});
 await prisma.$transaction(async db=>{
  const updated=await db.paymentTransaction.updateMany({where:{reference:ref,status:'PENDING'},data:{status:'SUCCESS',providerPayload:d}});
  if(!updated.count)return;
  if(tx.purpose==='COSMETIC'){
   await db.ownedCosmetic.create({data:{userId:tx.userId,cosmeticCode:tx.itemCode,paymentReference:ref}});
  }
  if(tx.purpose==='SUBSCRIPTION'){
   const yearly=tx.itemCode==='elite-yearly';
   await db.subscription.create({data:{userId:tx.userId,planCode:tx.itemCode,providerReference:ref,status:'ACTIVE',startsAt:new Date(),endsAt:new Date(Date.now()+(yearly?365:30)*86400000)}});
  }
 });
 return NextResponse.json({received:true});
}
