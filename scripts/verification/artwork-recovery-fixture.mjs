import { returningArtist } from './returning-artist.mjs';
export async function recoveryFixture(page, gallery) {
  await returningArtist(page);
  const state={tickets:0,transfers:0,completions:0,failSave:true,saved:null,signedOut:false,holdTransfer:false,releaseTransfer:null,holdSave:false,releaseSave:null};
  const art={...gallery.artworks[0],imageId:gallery.artworks[0].image.id,status:'PUBLISHED',revision:1,hasUnpublishedChanges:false};
  await page.route('**/qa-image-transfer/*',route=>{
    state.transfers++;
    if(state.holdTransfer)return new Promise(resolve=>{state.releaseTransfer=()=>route.fulfill({status:204,body:''}).catch(()=>{}).finally(resolve);});
    return route.fulfill({status:state.transfers===1?500:204,body:''});
  });
  await page.route('**/api/auth/sign-out',route=>{
    state.signedOut=true;
    return route.fulfill({json:{success:true}});
  });
  await page.route('**/api/v1/admin/**',route=>{
    const request=route.request(),path=new URL(request.url()).pathname;
    if(path.endsWith('/session'))return route.fulfill({status:state.signedOut?401:200,
      json:{name:'Artist',email:'artist@amal.test',emailVerified:true,role:'artist'}});
    if(path.endsWith('/uploads')){
      state.tickets++;
      return route.fulfill({json:{id:'test-upload-'+state.tickets,url:new URL('/qa-image-transfer/'+state.tickets,page.url()).href,fields:{}}});
    }
    if(path.endsWith('/complete')){
      state.completions++;
      return route.fulfill({status:state.completions===1?503:200,json:state.completions===1
        ? {message:'Processing interrupted'}
        : {...art.image,id:'replacement-image',detail:'/identity/graphite-rose.webp'}});
    }
    if(request.method()==='PATCH' && path.includes('/artworks/')){
      state.saved=request.postDataJSON();
      if(state.holdSave)return new Promise(resolve=>{state.releaseSave=()=>route.fulfill({status:503,json:{message:'Test save failed'}}).finally(resolve);});
      return route.fulfill({status:state.failSave?503:200,json:state.failSave?{message:'Test save failed'}:{...art,...state.saved}});
    }
    const fixtures={artworks:{items:[art],total:1},settings:gallery.settings};
    const key=path.split('/').pop();
    return route.fulfill({json:fixtures[key] || {note:null}});
  });
  return state;
}
