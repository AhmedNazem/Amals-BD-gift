import { returningArtist } from './returning-artist.mjs';
export async function mockArtistAccess(page) {
  await returningArtist(page);
  const state = { mode: 'anonymous', otp: 'wrong', signOutFails: false };
  const owner = { name:'Artist', email:'artist@amal.test', emailVerified:true, role:'artist' };
  const settings = { title:'Test studio', titleAr:'', statement:'Test', statementAr:'', email:null, whatsapp:null, instagram:null, revision:1 };
  await page.route('**/api/v1/admin/**', route => {
    const path = new URL(route.request().url()).pathname;
    if(path.endsWith('/session')) {
      const status = state.mode === 'offline' ? 503 : state.mode === 'ready' ? 200 : 401;
      return route.fulfill({status,json:status === 200 ? owner : {message:'Unavailable'}});
    }
    const data = path.endsWith('/settings') ? settings : path.endsWith('/artworks') ? {items:[],total:0} : {note:null};
    return route.fulfill({json:data});
  });
  await page.route('**/api/auth/**', route => {
    const path = new URL(route.request().url()).pathname;
    if(path.endsWith('/sign-out')) {
      if(state.signOutFails) return route.fulfill({status:503,json:{message:'Unavailable'}});
      state.mode = 'anonymous';
    }
    if(path.endsWith('/sign-in/email-otp')) {
      if(state.otp !== 'valid') return route.fulfill({
        status:state.otp === 'limited' ? 429 : 400,
        json:{message:'Invalid code'},
      });
      state.mode = 'ready';
    }
    return route.fulfill({json:{success:true}});
  });
  return state;
}
