import asyncio
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True); c=await signed_in_context(b,viewport={'width':414,'height':761}); page=await c.new_page()
  await page.goto('http://localhost:8080/configuracoes',wait_until='networkidle')
  assert '/configuracoes' in page.url
  await page.get_by_role('button',name='Abrir menu',exact=True).click()
  await page.get_by_role('link',name='Configurações',exact=True).wait_for()
  assert await page.get_by_role('link',name='Painel Administrativo',exact=True).count()==0
  await page.screenshot(path='/tmp/browser/video-check/common-menu.png')
  await page.goto('http://localhost:8080/admin/videoaulas',wait_until='networkidle')
  await page.get_by_role('heading',name='Acesso restrito',exact=True).wait_for()
  result=await page.evaluate('''async()=>{
    const {supabase:s}=await import('/src/integrations/supabase/client.ts');
    const owner=await s.rpc('is_owner');
    const category=await s.from('video_categories').insert({title:'Unauthorized test'});
    const video=await s.from('video_lessons').insert({category_id:crypto.randomUUID(),title:'Unauthorized test',video_url:'https://www.youtube.com/watch?v=M7lc1UVf-VE',authorized:true,published:true});
    const update=await s.from('video_lessons').update({title:'Unauthorized test'}).eq('id',crypto.randomUUID()).select('id');
    const remove=await s.from('video_lessons').delete().eq('id',crypto.randomUUID()).select('id');
    const draft=await s.from('content_drafts').upsert({kind:'tips',slug:'unauthorized-test',data:[],position:0});
    const publish=await s.rpc('publish_content');
    const grant=await s.rpc('set_admin_role',{_target_user_id:crypto.randomUUID(),_enabled:true});
    return {owner:owner.data,categoryDenied:!!category.error,videoDenied:!!video.error,updateRows:update.data?.length,deleteRows:remove.data?.length,draftDenied:!!draft.error,publishDenied:!!publish.error,grantDenied:!!grant.error};
  }''')
  assert result=={'owner':False,'categoryDenied':True,'videoDenied':True,'updateRows':0,'deleteRows':0,'draftDenied':True,'publishDenied':True,'grantDenied':True},result
  print('PASS common-user UI and database permissions',result)
  await b.close()
asyncio.run(main())
