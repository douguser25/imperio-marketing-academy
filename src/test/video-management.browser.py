import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context
from PIL import Image

async def main():
 async with async_playwright() as p:
  browser = await p.chromium.launch(headless=True)
  ctx = await signed_in_context(browser)
  page = await ctx.new_page()
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  await page.goto('http://localhost:8080/videoaulas',wait_until='networkidle')
  await page.get_by_role('link',name='Adicionar videoaula').wait_for(timeout=30000)
  await page.get_by_role('link',name='Adicionar videoaula').click()
  await page.get_by_label('Nome do vídeo',exact=True).wait_for(timeout=30000)
  category='Verificação temporária de videoaulas'
  if await page.get_by_role('button',name='Excluir categoria '+category,exact=True).count()==0:
   await page.get_by_label('Nome da categoria',exact=True).fill(category)
   await page.get_by_role('button',name='Criar categoria',exact=True).click()
  await page.locator('select').get_by_role('option',name=category).wait_for(state='attached')
  await page.locator('select').select_option(label=category)
  await page.get_by_label('Nome do vídeo',exact=True).fill('Verificação temporária de publicação')
  await page.get_by_label('Descrição',exact=True).fill('Conteúdo temporário para testar cadastro e publicação; removido após a verificação.')
  await page.get_by_label('Link do vídeo (YouTube ou Vimeo)',exact=True).fill('https://www.youtube.com/watch?v=M7lc1UVf-VE')
  Image.new('RGB',(320,180),(100,100,100)).save('/tmp/browser/video-check/cover.png')
  await page.set_input_files('input[type=file]','/tmp/browser/video-check/cover.png')
  await page.get_by_label('Este vídeo é próprio ou tenho autorização para incorporá-lo.').check()
  await page.get_by_role('button',name='Salvar e publicar',exact=True).click()
  await page.get_by_role('heading',name='Verificação temporária de publicação',exact=True).wait_for()
  await page.screenshot(path='/tmp/browser/video-check/owner-saved.png')
  public=await browser.new_context()
  student=await public.new_page()
  await student.goto('http://localhost:8080/videoaulas',wait_until='networkidle')
  await student.get_by_role('heading',name='Verificação temporária de publicação',exact=True).wait_for()
  assert await student.get_by_role('link',name='Adicionar videoaula').count()==0
  img=student.get_by_role('img',name='Verificação temporária de publicação',exact=True)
  assert await img.evaluate('(img)=>img.complete && img.naturalWidth>0')
  await student.get_by_role('link').filter(has=student.get_by_role('heading',name='Verificação temporária de publicação',exact=True)).click()
  await student.locator('iframe').wait_for()
  assert 'youtube-nocookie.com/embed/M7lc1UVf-VE' in await student.locator('iframe').get_attribute('src')
  await page.get_by_role('button',name='Editar Verificação temporária de publicação',exact=True).click()
  await page.get_by_label('Nome do vídeo',exact=True).fill('Verificação temporária editada')
  await page.get_by_role('button',name='Salvar e publicar',exact=True).click()
  await page.get_by_role('heading',name='Verificação temporária editada',exact=True).wait_for()
  await student.reload(wait_until='networkidle')
  await student.get_by_role('heading',name='Verificação temporária editada',exact=True).wait_for()
  page.on('dialog', lambda d: d.accept())
  await page.get_by_role('button',name='Excluir Verificação temporária editada',exact=True).click()
  await page.get_by_role('heading',name='Verificação temporária editada',exact=True).wait_for(state='detached')
  await page.get_by_role('button',name='Excluir categoria '+category,exact=True).click()
  await page.get_by_role('button',name='Excluir categoria '+category,exact=True).wait_for(state='detached')
  await student.goto('http://localhost:8080/videoaulas',wait_until='networkidle')
  assert await student.get_by_role('heading',name='Verificação temporária editada',exact=True).count()==0
  await page.set_viewport_size({'width':414,'height':761})
  await page.get_by_role('button',name='Abrir menu',exact=True).click()
  await page.get_by_role('link',name='Painel Administrativo',exact=True).wait_for()
  await page.screenshot(path='/tmp/browser/video-check/owner-mobile.png')
  assert await page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  print('PASS: cadastro, upload, publicação, leitura pública, página individual, edição, exclusão, menu proprietário mobile; page errors:',errors)
  await browser.close()
asyncio.run(main())
