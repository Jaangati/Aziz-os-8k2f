from playwright.sync_api import sync_playwright
import time, json, base64
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 page=b.new_page()
 page.set_default_timeout(3000)
 page.on('pageerror',lambda e: print(str(e)[:180]))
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
 for width in [1366,390]:
  page.set_viewport_size({'width':width,'height':820})
  for route in ['wealth','planner','links','settings','transaction','today']:
   page.goto('http://127.0.0.1:8191/Aziz-os-8k2f/?page='+route)
   page.wait_for_timeout(450)
   assert page.evaluate('document.documentElement.scrollWidth')<=width
   page.locator('main.main').wait_for()
   print(width,route,'OK')
   if route=='today':
    page.get_by_text('Trip 1366',exact=True).click()
    page.locator('.life-row').first.wait_for()
    assert 'page=planner' in page.url
   if route=='planner':
    page.get_by_text('Add plan',exact=True).click()
    page.locator('dialog input[maxlength="160"]').fill('Trip '+str(width))
    page.get_by_text('Save record',exact=True).click()
    page.get_by_text('Trip '+str(width),exact=True).wait_for()
   if route=='settings' and width==1366:
    page.set_default_timeout(10000)
    for box in page.locator('input[autocomplete=new-password]').all():box.fill('synthetic demo password')
    with page.expect_download() as d:page.get_by_text('Save encrypted backup').click()
    path=d.value.path()
    before=mock['records']
    assert len(before)==2
    mock.update(records=[],revision=3)
    page.locator('input[autocomplete=new-password]').first.fill('synthetic demo password')
    page.locator('input[type=file]').first.set_input_files(path)
    page.get_by_text('Restore missing records',exact=True).click()
    page.get_by_text('Restore completed.',exact=False).first.wait_for()
    assert mock['records']==before
    print('Restored both records')
    page.set_default_timeout(4000)
   if route=='wealth' and width==1366:
    page.get_by_text('Add record',exact=True).click()
    page.locator('dialog input[maxlength="160"]').fill('Car')
    page.locator('input[name=amount]').fill('123.45')
    page.get_by_text('Save record',exact=True).click()
    page.get_by_text('Car',exact=True).wait_for()
 b.close()