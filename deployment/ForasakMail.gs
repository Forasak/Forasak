// Use a separate Apps Script project. Set FORASAK_RELAY_KEY in Script Properties.
function officialSender_() {
  const expected = PropertiesService.getScriptProperties().getProperty("OFFICIAL_SENDER") || "forasak.eg@gmail.com";
  const actual = Session.getEffectiveUser().getEmail().toLowerCase();
  if (!actual || actual !== expected.trim().toLowerCase()) throw Error("Deploy from the official Forasak account.");
  return actual;
}

function doPost(e) {
  let ok = false, sender = "";
  try {
    const data = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('FORASAK_RELAY_KEY');
    if (!key || key.length < 32 || data.key !== key) throw Error('denied');
    sender = officialSender_();
    if (data.sender !== sender) throw Error("Wrong sender");
    const address = /^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/;
    if (!address.test(data.recipient) || (data.replyTo && !address.test(data.replyTo)) ||
        !data.subject || /[\r\n]/.test(data.subject) || !data.body || MailApp.getRemainingDailyQuota() < 1) throw Error('invalid');
    const mail = {name:'فُرَصَك',to:data.recipient,subject:data.subject,body:data.body};
    if (data.htmlBody) mail.htmlBody = data.htmlBody;
    if (data.replyTo) mail.replyTo = data.replyTo;
    MailApp.sendEmail(mail);
    ok = true;
  } catch (_) { ok = false; }
  return ContentService.createTextOutput(JSON.stringify({ok,sender:ok ? sender : undefined})).setMimeType(ContentService.MimeType.JSON);
}

// Run once from the editor. No spreadsheet, subscriber or campaign is touched.
function sendSingleTest() {
  officialSender_();
  const to = PropertiesService.getScriptProperties().getProperty('TEST_RECIPIENT');
  if (!to || /[,;\s<>]/.test(to)) throw Error('Set one TEST_RECIPIENT first.');
  MailApp.sendEmail({name:'فُرَصَك',to,subject:'فرصك | اختبار وصول البريد',body:'دي رسالة اختبار واحدة من فرصك. لم تتم إضافتك لقائمة المشتركين.',htmlBody:'<div dir="rtl" style="color:#1b263b"><h2 style="color:#006b5f">مرحبًا من فُرصك</h2><p>دي رسالة اختبار واحدة من فرصك. لم تتم إضافتك لقائمة المشتركين.</p></div>'});
}
