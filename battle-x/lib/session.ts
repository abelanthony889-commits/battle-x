import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
// Cookie format: userId.expiryUnix.signature; issue only after your auth provider verifies credentials.
export async function getUserId() {
 const secret=process.env.SESSION_SECRET;
 if(!secret) throw new Error('SESSION_SECRET is not configured');
 const token=(await cookies()).get('bx_session')?.value;
 if(!token) return null;
 const [uid,expiry,sig]=token.split('.');
 if(!uid||!expiry||!sig||!/^\d+$/.test(expiry)||Number(expiry)<Math.floor(Date.now()/1000)) return null;
 const expected=createHmac('sha256',secret).update(`${uid}.${expiry}`).digest('hex');
 const a=Buffer.from(sig,'hex'), b=Buffer.from(expected,'hex');
 if(a.length!==b.length||!timingSafeEqual(a,b)) return null;
 return uid;
}
