import {verifyBackup} from './backup.mjs';

const utf = new TextEncoder();
const magic = utf.encode('ATLAS02!');
const random = n => crypto.getRandomValues(new Uint8Array(n));
async function key(password,salt){
  if(password.trim().length < 14) throw Error('Use at least 14 characters for your backup passphrase.');
  const base = await crypto.subtle.importKey('raw',utf.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,
    {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function seal(archive,password){
  await verifyBackup(archive);
  const salt=random(16), iv=random(12);
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:magic},
    await key(password,salt),utf.encode(JSON.stringify(archive)));
  const blob=new Blob([magic,salt,iv,cipher]);
  if(blob.size>150*1024*1024)throw Error('Archive exceeds the restore limit.');
  return blob;
}
export async function openArchive(file,password){
  if(file.size>150*1024*1024) throw Error('Backup file is too large.');
  const header=new Uint8Array(await file.slice(0,36).arrayBuffer());
  const encrypted=magic.every((b,i)=>header[i]===b);
  let archive;
  if(encrypted){
    const secret=await key(password,header.slice(8,24));
    try{
      const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:header.slice(24),additionalData:magic},
        secret,await file.slice(36).arrayBuffer());
      archive=JSON.parse(new TextDecoder().decode(plain));
    }catch{throw Error('Incorrect passphrase or damaged backup.');}
  }else{
    if(file.name?.endsWith('.atlas'))throw Error('Invalid encrypted archive.');
    archive=JSON.parse(await file.text());
  }
  await verifyBackup(archive);
  return {archive,encrypted};
}