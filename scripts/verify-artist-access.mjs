import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mockArtistAccess } from './verification/artist-access-fixture.mjs';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const text = {
  en: {email:'Email address', send:'Send sign-in code', code:'Email code', open:'Open your space',
    change:'Change email', signout:'Sign out', reload:'Reload', again:'Try again', resend:/Resend/,
    session:'Your session has ended.', limited:'Please wait a minute'},
  ar: {email:'البريد الإلكتروني', send:'إرسال رمز الدخول', code:'رمز البريد', open:'افتحي مساحتكِ',
    change:'تغيير البريد', signout:'تسجيل الخروج', reload:'إعادة تحميل', again:'حاولي مجدداً', resend:/إعادة الإرسال/,
    session:'انتهت جلستكِ.', limited:'انتظري دقيقة'},
};
const browser = await chromium.launch({channel:'chrome'});
try {
  for(const lang of ['en','ar']) for(const [width,height] of [[1366,900],[390,844],[320,568]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const state = await mockArtistAccess(page), t = text[lang];
    const button = name => page.getByRole('button',{name,exact:typeof name === 'string'});
    await page.goto(base+'/'+lang+'/admin');
    await page.getByLabel(t.email,{exact:true}).fill('artist@amal.test');
    await button(t.send).click();
    const code = page.getByLabel(t.code,{exact:true});
    await code.waitFor();
    assert(await code.evaluate(el => el === document.activeElement),'Code input receives focus');
    assert(await button(t.resend).isDisabled(),'Resend has a cooldown');
    await code.fill('123456');
    await button(t.open).click();
    await page.locator('.form-error').waitFor();
    assert.equal(await page.locator('.admin-shell').count(),0);
    state.otp = 'limited';
    await button(t.open).click();
    await page.getByText(t.limited,{exact:false}).waitFor();
    await button(t.change).click();
    assert.equal(await code.count(),0);
    assert(await page.getByLabel(t.email,{exact:true}).evaluate(el => el === document.activeElement),'Email input receives focus');
    assert.equal(await page.getByLabel(t.email,{exact:true}).inputValue(),'artist@amal.test');
    await button(t.send).click();
    await code.fill('123456');
    state.otp = 'valid';
    await button(t.open).click();
    await page.locator('.admin-shell').waitFor();
    await page.reload();
    await page.locator('.admin-shell').waitFor();
    state.signOutFails = true;
    await button(t.signout).click();
    // Inside the studio a failure arrives as a toast with Reload; the sign-in screen keeps its inline message.
    await page.locator('.dashboard-toast.error').waitFor();
    state.mode = 'anonymous';
    await button(t.reload).click();
    await page.locator('.artist-login').waitFor();
    await page.getByText(t.session,{exact:false}).waitFor();
    assert.equal(await page.locator('.admin-shell').count(),0);
    state.mode = 'offline';
    await button(t.again).click();
    await page.locator('.admin-message.error').waitFor();
    state.mode = 'ready';
    await button(t.again).click();
    await page.locator('.admin-shell').waitFor();
    state.signOutFails = false;
    await button(t.signout).click();
    await page.locator('.artist-login').waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1),'No horizontal overflow');
    assert.deepEqual(errors,[]);
    console.log('PASS email flow, reload, expiry, retry, sign-out',lang,width,height);
    await page.close();
  }
} finally { await browser.close(); }
