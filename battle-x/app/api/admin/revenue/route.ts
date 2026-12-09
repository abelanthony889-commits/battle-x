import { NextResponse } from 'next/server';
import { getUserId } from '@/lib/session';
import { prisma } from '@/lib/prisma';
export async function GET(){
 try{
  const id=await getUserId(); if(!id)return NextResponse.json({error:'Unauthorized'},{status:401});
  const admin=await prisma.user.findUnique({where:{id},select:{role:true}}); if(admin?.role!=='ADMIN')return NextResponse.json({error:'Forbidden'},{status:403});
  const [paymentTotals,adTotals,sponsorTotals,users,subscriptions,rewards,transactions]=await Promise.all([
   prisma.paymentTransaction.groupBy({by:['purpose'],where:{status:'SUCCESS'},_sum:{amountKobo:true}}),
   prisma.adRevenue.aggregate({_sum:{amountKobo:true}}),
   prisma.sponsorship.aggregate({where:{status:'PAID'},_sum:{amountKobo:true}}),
   prisma.user.count(),prisma.subscription.count({where:{status:'ACTIVE'}}),prisma.adReward.count({where:{status:'VERIFIED'}}),
   prisma.paymentTransaction.findMany({where:{status:'SUCCESS'},select:{amountKobo:true,purpose:true,reference:true,provider:true,createdAt:true},orderBy:{createdAt:'desc'},take:20})
  ]);
  const sum=(purpose:string)=>paymentTotals.find(x=>x.purpose===purpose)?._sum.amountKobo??0;
  const shop=sum('COSMETIC'),subs=sum('SUBSCRIPTION'),ads=adTotals._sum.amountKobo??0,sponsors=sponsorTotals._sum.amountKobo??0;
  return NextResponse.json({currency:'NGN',totalKobo:shop+subs+ads+sponsors,adsKobo:ads,shopKobo:shop,subscriptionsKobo:subs,sponsorshipsKobo:sponsors,users,activeSubscriptions:subscriptions,verifiedAdRewards:rewards,transactions});
 }catch{return NextResponse.json({error:'Unable to load revenue report'},{status:500});}
}
