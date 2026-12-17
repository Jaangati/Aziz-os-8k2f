from playwright.sync_api import sync_playwright
import time, json, base64
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 page=b.new_page()
 page.set_default_timeout(3000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 mock={'revision':0,'records':[]}
 state={'entries':[],'notifications':[],'activity':[],'runs':[],'settings':{'name':'Demo','timezone':'Asia/Qatar','currency':'QAR','morning_hour':8,'evening_hour':18,'monthly_budget_minor':0,'paused':False},'capabilities':{},'user':{'name':'Demo','email':'demo@example.invalid'}}
 def respond(route):
  if '/assets/' in route.request.url:return route.fulfill(status=204)
  if route.request.url.startswith('http://127.0.0.1:'):return route.fulfill(path='pages-dist/'+(route.request.url.split('8k2f/')[1].split('?')[0] or 'index.html'))
  if 'atlas_life' in route.request.url:
   body=route.request.post_data_json or {}
   if 'items' in body:mock.update(records=body['items'],revision=mock['revision']+1)
   return route.fulfill(json=mock)
  return route.fulfill(json=state)
 page.route('**/*',respond)
 def enc(o):return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
 session={'user':{'id':'demo','factors':[]},'access_token':enc({'alg':'HS256'})+'.'+enc({'aal':'aal1','exp':int(time.time())+1800})+'.YWJj','expires_at':int(time.time())+1800,'refresh_token':'synthetic'}
 page.add_init_script("localStorage.setItem('atlas-personal-auth',"+json.dumps(json.dumps(session))+")")
 page.emulate_media(reduced_motion='reduce')
 for width in [1366,390]:
  page.set_viewport_size({'width':width,'height':820})
  for route in ['wealth','planner','links','settings','transaction','today','guardian','person','task','goal','note','memory','document','assistant']:
   page.goto('http://127.0.0.1:8191/Aziz-os-8k2f/?page='+route)
   page.locator('main.main').wait_for()
   page.wait_for_timeout(150)
   assert not errors,errors
   assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,route)
   if route=='today':
    page.locator('.orbit-map header button').click(timeout=2500)
    assert page.locator('.orbit-map.still').count()==1
    page.locator('.orbit-modes button').last.click(timeout=2500)
    assert 'Connections' in page.locator('.orbit-links').inner_text()
   if route=='wealth':
    assert page.locator('.life-totals article:first-child small').evaluate('e=>getComputedStyle(e).color')=='rgb(246, 245, 248)'
   if route=='planner':
    assert page.locator('.week-days button').count()==7
    page.locator('.week-days button').first.click()
    assert page.locator('button[aria-pressed=true]').inner_text()=='Day'
   print(width,route,'OK')
 b.close()
