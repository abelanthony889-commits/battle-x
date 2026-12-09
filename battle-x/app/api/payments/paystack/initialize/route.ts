import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { getUserId } from '@/lib/session';
import { prisma } from '@/lib/prisma';

const catalog:Record<string,{amount:number;purpose:string}>={
 'rookie-monthly':{amount:250000,purpose:'SUBSCRIPTION'},
 'elite-yearly':{amount:2400000,purpose:'SUBSCRIPTION'},
 'ember-mask':{amount:50000,purpose:'COSMETIC'},
 'night-ops':{amount:120000,purpose:'COSMETIC'},
 'volt-wrap':{amount:75000,purpose:'COSMETIC'}
};
export async function POST(req:Request){
 try{
  const userId=await getUserId(); if(!userId)return NextResponse.json({error:'Sign in is required before checkout.'},{status:401});
  const body=await req.json(); const code=String(body.code??''); const product=catalog[code];
  if(!product)return NextResponse.json({error:'Unknown product.'},{status:400});
  const secret=process.env.PAYSTACK_SECRET_KEY; if(!secret)return NextResponse.json({error:'Paystack is not configured yet.'},{status:503});
  const user=await prisma.user.findUnique({where:{id:userId},select:{email:true}}); if(!user)return NextResponse.json({error:'Account not found.'},{status:404});
  const reference=`bx_${randomUUID().replaceAll('-','')}`;
  await prisma.paymentTransaction.create({data:{userId,provider:'PAYSTACK',reference,amountKobo:product.amount,purpose:product.purpose,itemCode:code}});
  const response=await fetch('https://api.paystack.co/transaction/initialize',{method:'POST',headers:{Authorization:`Bearer ${secret}`,'Content-Type':'application/json'},body:JSON.stringify({email:user.email,amount:product.amount,reference,currency:'NGN',callback_url:`${process.env.WEB_ORIGIN??'http://localhost:3000'}/payment/complete`,metadata:{userId,code}})});
  const data=await response.json();
  if(!response.ok||!data.status){await prisma.paymentTransaction.update({where:{reference},data:{status:'FAILED'}});return NextResponse.json({error:'Could not initialize payment.'},{status:502});}
  return NextResponse.json({authorizationUrl:data.data.authorization_url,reference});
 }catch(e){console.error('Paystack initialize error',e);return NextResponse.json({error:'Checkout could not be started.'},{status:500});}
}
