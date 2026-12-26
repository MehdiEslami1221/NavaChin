// Shared by the browser, verification job, and deployment. No credentials in the bundle.
export async function derive(password,salt){
 const clean=password.trim().replace(/[\u200B-\u200F\u2060\uFEFF]/gu,'').normalize('NFC');
 if([...clean].length<8 || clean.length>160 || !salt)throw Error('رمز باید بین ۸ تا ۱۶۰ نویسه باشد.');
 const bytes=new TextEncoder();
 const material=await crypto.subtle.importKey('raw',bytes.encode(clean),'PBKDF2',false,['deriveBits']);
 const value=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes.encode(salt)},material,256);
 return Array.from(new Uint8Array(value),v=>v.toString(16).padStart(2,'0')).join('');
}
