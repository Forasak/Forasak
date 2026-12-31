// Simulate Apps Script. No credentials, network or real recipients.
const vm = require('node:vm');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const sender = "forasak.eg@gmail.com";
const key = "x".repeat(32);
const properties = new Map([["FORASAK_RELAY_KEY",key]]);
let account = sender, busy = false, sends = 0, fail = false, quota = 10;
const context = {
  console:{warn(){}},
  Session:{getEffectiveUser:()=>({getEmail:()=>account})},
  PropertiesService:{getScriptProperties:()=>({
    getProperty:k=>properties.get(k), setProperty:(k,v)=>properties.set(k,v),
    getProperties:()=>Object.fromEntries(properties),deleteProperty:k=>properties.delete(k)
  })},
  LockService:{getScriptLock:()=>({tryLock:()=>!busy,releaseLock(){}})},
  ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})},
  MailApp:{getRemainingDailyQuota:()=>quota,sendEmail:()=>{sends++;if(fail)throw Error("ambiguous result")}}
};
vm.runInNewContext(fs.readFileSync("deployment/ForasakMail.gs","utf8"),context);
function send(change={}) {
  return context.doPost({postData:{contents:JSON.stringify({sender,key,recipient:"local@example.invalid",
    subject:"Test",body:"hello",deliveryId:"inquiry-"+"b".repeat(32),...change})}});
}
assert.equal(send({key:"bad"}).ok,false);
assert.equal(send({deliveryId:undefined}).ok,false);
assert.equal(send({subject:"bad\nvalue"}).ok,false);
account="personal@example.invalid";
assert.equal(send().ok,false);
account=sender;
busy=true;assert.equal(send().retry,true);busy=false;
quota=0;assert.equal(send().retry,true);quota=10;
assert.equal(sends,0);
assert.equal(send().sender,sender);
assert.equal(send().ok,true);
assert.equal(sends,1);
const welcome={deliveryId:"welcome-"+"d".repeat(32)+"-638889899999999999"};
fail=true;assert.equal(send(welcome).review,true);fail=false;
assert.equal(send(welcome).review,true);
assert.equal(sends,2);
assert.equal(send({...welcome,deliveryId:welcome.deliveryId.slice(0,-1)+"8"}).ok,true);
assert.equal(sends,3);
assert.ok(!JSON.stringify([...properties]).includes("local@example.invalid"));
console.log("PASS sender, validation, lock, quota, duplicate, uncertain delivery, renewed consent");
