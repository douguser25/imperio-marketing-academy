import asyncio
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True); c=await signed_in_context(b,viewport={'width':414,'height':800}); page=await c.new_page()
  await page.goto('http://localhost:8080/',wait_until='networkidle')
  await page.get_by_role('button',name='Abrir assistente de IA').click()
  credits=page.get_by_label('Créditos disponíveis')
  await page.wait_for_function("()=>/\\d/.test(document.querySelector('[aria-label=\"Créditos disponíveis\"]')?.textContent||'')",timeout=20000)
  before=int((await credits.text_content()).split(':')[1])
  await page.get_by_label('Digite sua pergunta').fill('Em uma frase: o que é copywriting?')
  await page.get_by_role('button',name='Enviar pergunta').click()
  await page.wait_for_function(f"()=>(document.querySelector('[aria-label=\"Créditos disponíveis\"]')?.textContent||'').trim()!=='Créditos: {before}'",timeout=120000)
  after=int((await credits.text_content()).split(':')[1])
  await page.wait_for_timeout(1500)
  log=await page.get_by_role('log').inner_text()
  await page.screenshot(path='/tmp/browser/ai-chat.png')
  assert after==before-1,(before,after,log)
  await page.reload(wait_until='networkidle')
  await page.get_by_role('button',name='Abrir assistente de IA').click()
  await page.wait_for_function("()=>/\\d/.test(document.querySelector('[aria-label=\"Créditos disponíveis\"]')?.textContent||'')",timeout=20000)
  reloaded=int((await credits.text_content()).split(':')[1])
  await page.get_by_role('button',name='Histórico').click()
  hist=await page.get_by_label('Histórico de conversas').inner_text()
  assert reloaded==after,(after,reloaded)
  assert 'copywriting' in hist.lower(),hist
  print('PASS',before,after,reloaded,log[-300:])
  await b.close()
asyncio.run(main())
