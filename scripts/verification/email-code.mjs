import assert from 'node:assert/strict';

export async function signInWithEmailCode(page, base, email) {
  await page.goto(base + '/en/admin');
  await page.getByLabel('Email address', {exact:true}).fill(email);
  await page.getByRole('button', {name:'Send sign-in code',exact:true}).click();
  await page.getByLabel('Email code', {exact:true}).waitFor();
  const mail = await fetch('http://127.0.0.1:8025/api/v1/messages').then(r => r.json());
  const sent = mail.messages.find(m => m.Subject === 'Your Amal Gallery sign-in code' &&
    m.To.some(recipient => recipient.Address === email));
  assert(sent, 'The test inbox must receive the artist sign-in code');
  const message = await fetch('http://127.0.0.1:8025/api/v1/message/' + sent.ID).then(r => r.json());
  const code = message.Text.match(/code is (\d{6})\./)?.[1];
  assert(code);
  const wrong = await page.request.post(base + '/api/auth/sign-in/email-otp', {
    data:{email,otp:code === '000000' ? '111111' : '000000'},headers:{Origin:base},
  });
  assert(!wrong.ok(), 'Wrong codes must be rejected');
  await page.getByLabel('Email code', {exact:true}).fill(code);
  await page.getByRole('button', {name:'Open your space',exact:true}).click();
  await page.locator('.admin-shell').waitFor();
  const replay = await page.request.post(base + '/api/auth/sign-in/email-otp', {
    data:{email,otp:code},headers:{Origin:base},
  });
  assert(!replay.ok(),'Codes must be single-use');
}
