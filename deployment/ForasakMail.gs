// Use a separate Apps Script project. Set FORASAK_RELAY_KEY in Script Properties.
function officialSender_() {
  const expected = PropertiesService.getScriptProperties().getProperty("OFFICIAL_SENDER") || "forasak.eg@gmail.com";
  const actual = Session.getEffectiveUser().getEmail().toLowerCase();
  if (!actual || actual !== expected.trim().toLowerCase()) throw Error("Deploy from the official Forasak account.");
  return actual;
}

// Persistent receipt per logical delivery. Only opaque IDs, timestamps and state are stored.
function deliverOnce_(id, mail) {
  if (typeof id !== "string" || !/^(?:inquiry-[a-f0-9]{32}|broadcast-[a-f0-9]{32}|welcome-[a-f0-9]{32}-[0-9]{1,20})$/.test(id)) return {};
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return {retry:true};
  const store = PropertiesService.getScriptProperties();
  const key = "delivery." + id;
  try {
    const now = Date.now();
    const previous = store.getProperty(key);
    if (previous) return previous.startsWith("sent:") ? {ok:true} : {review:true};
    if (MailApp.getRemainingDailyQuota() < 1) return {retry:true};
    if (now - Number(store.getProperty("lastCleanup") || 0) > 3600000) {
      const entries = store.getProperties();
      for (const name of Object.keys(entries)) {
        if (name.startsWith("delivery.") && entries[name].startsWith("sent:") &&
            now - Number(entries[name].slice(5)) > 7 * 86400000) store.deleteProperty(name);
      }
      store.setProperty("lastCleanup", String(now));
    }
    // If the provider accepted the mail but the acknowledgement was lost, do not replay blindly.
    store.setProperty(key, "pending:" + now);
    try {
      MailApp.sendEmail(mail);
      store.setProperty(key, "sent:" + now);
      return {ok:true};
    } catch (_) {
      console.warn("Review uncertain mail delivery " + id);
      return {review:true};
    }
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  let result = {ok:false};
  try {
    const data = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('FORASAK_RELAY_KEY');
    if (!key || key.length < 32 || data.key !== key) throw Error('denied');
    const sender = officialSender_();
    if (data.sender !== sender) throw Error("Wrong sender");
    const address = /^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/;
    if (!address.test(data.recipient) || (data.replyTo && !address.test(data.replyTo)) ||
        !data.subject || /[\r\n]/.test(data.subject) || !data.body) throw Error('invalid');
    const mail = {name:'فُرَصَك',to:data.recipient,subject:data.subject,body:data.body};
    if (data.htmlBody) mail.htmlBody = data.htmlBody;
    if (data.replyTo) mail.replyTo = data.replyTo;
    const receipt = deliverOnce_(data.deliveryId, mail);
    result = receipt.ok ? {ok:true,sender} : {ok:false,retry:!!receipt.retry,review:!!receipt.review};
  } catch (_) { result = {ok:false}; }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// Run once from the editor. No spreadsheet, subscriber or campaign is touched.
function sendSingleTest() {
  officialSender_();
  const to = PropertiesService.getScriptProperties().getProperty('TEST_RECIPIENT');
  if (!to || /[,;\s<>]/.test(to)) throw Error('Set one TEST_RECIPIENT first.');
  MailApp.sendEmail({name:'فُرَصَك',to,subject:'فرصك | اختبار وصول البريد',body:'دي رسالة اختبار واحدة من فرصك. لم تتم إضافتك لقائمة المشتركين.',htmlBody:'<div dir="rtl" style="color:#1b263b"><h2 style="color:#006b5f">مرحبًا من فُرصك</h2><p>دي رسالة اختبار واحدة من فرصك. لم تتم إضافتك لقائمة المشتركين.</p></div>'});
}
