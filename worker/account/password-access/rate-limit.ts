import {createHash} from 'node:crypto';
import type {D1Database} from '@cloudflare/workers-types';
const windowMs=15*60_000;
/** Live counters each scope may hold; a flood in one scope cannot refuse the counters another one needs. */
const scopeRows=10_000;
export type AttemptBucket=readonly [scope:string,value:string,limit:number];

/**
 * Hashed fifteen-minute counters shared by every anonymous or per-account limit. All or nothing: when one bucket
 * refuses, the ones already counted for this attempt are given back, so a request a wider limit (a network, every
 * address) refuses uses up neither its address's counter nor a row of that scope.
 */
export async function reserveAttempts(db:D1Database,buckets:readonly AttemptBucket[],now=Date.now()):Promise<boolean> {
 await db.prepare('DELETE FROM account_password_attempts WHERE expires_at<=?').bind(now).run();
 const counted:string[]=[];
 for(const [scope,value,limit] of buckets){
  const bucket=scope+':'+createHash('sha256').update(value).digest('hex');
  // Every bucket of the scope, and only those, sorts between "scope:" and "scope;".
  const row=await db.prepare('INSERT INTO account_password_attempts(bucket,attempts,expires_at) '
   +'SELECT ?,1,? WHERE (SELECT count(*) FROM account_password_attempts WHERE bucket>=? AND bucket<?)<? '
   +'ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<? RETURNING attempts')
   .bind(bucket,now+windowMs,scope+':',scope+';',scopeRows,limit).first<{attempts:number}>();
  if(!row){
   for(const given of counted){
    await db.prepare('UPDATE account_password_attempts SET attempts=attempts-1 WHERE bucket=?').bind(given).run();
    await db.prepare('DELETE FROM account_password_attempts WHERE bucket=? AND attempts<=0').bind(given).run();
   }
   return false;
  }
  counted.push(bucket);
 }
 return true;
}

export async function reservePasswordAttempt(db:D1Database,login:string,ip:string,now=Date.now()):Promise<boolean> {
 return reserveAttempts(db,[['address',ip,30],['login',login,12]],now);
}

/**
 * The keys an address is counted under. `host` is an IPv4 address, or the /64 of an IPv6 address: one site is
 * given a whole /64 and can use any address in it. `network` is the IPv4 /24 or the IPv6 /48 around it.
 */
export function addressKeys(address:string):{host:string;network:string}{
 const mapped=/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(address)?.[1];
 const groups=mapped?null:ipv6Groups(address);
 if(groups){
  const hex=groups.map(group=>group.toString(16));
  return {host:hex.slice(0,4).join(':')+'::/64',network:hex.slice(0,3).join(':')+'::/48'};
 }
 const ipv4=mapped??address,octets=/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/.exec(ipv4);
 return {host:ipv4,network:octets?`${octets[1]}.${octets[2]}.${octets[3]}.0/24`:ipv4};
}

/** The eight 16-bit groups of an IPv6 address in any textual form, or null for anything else. */
function ipv6Groups(address:string):number[]|null{
 const text=address.toLowerCase().replace(/^\[|\]$/g,'').split('%')[0];
 if(!text.includes(':'))return null;
 const halves=text.split('::');
 if(halves.length>2)return null;
 const head=halves[0]?halves[0].split(':'):[],tail=halves.length===2&&halves[1]?halves[1].split(':'):[];
 const missing=8-head.length-tail.length;
 if(halves.length===2?missing<1:missing!==0)return null;
 const parts=[...head,...Array<string>(halves.length===2?missing:0).fill('0'),...tail];
 return parts.every(part=>/^[0-9a-f]{1,4}$/.test(part))?parts.map(part=>parseInt(part,16)):null;
}
