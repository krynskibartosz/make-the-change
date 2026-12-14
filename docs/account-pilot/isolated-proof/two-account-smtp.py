import secrets
import json, os, re, time, urllib.request, urllib.error, urllib.parse
base='http://127.0.0.1:43991'
mail='http://127.0.0.1:43992'
origin='http://127.0.0.1:43993'
def req(root,path,data=None,token=None,method=None):
  hdr={'Content-Type':'application/json'}
  if token: hdr['Authorization']='Bearer '+token
  r=urllib.request.Request(root+path,data=None if data is None else json.dumps(data).encode(),headers=hdr,method=method)
  try:
    with urllib.request.urlopen(r,timeout=10) as f:return f.status,json.load(f)
  except urllib.error.HTTPError as e:return e.code,json.load(e)
def check(test,label):
  if not test: raise RuntimeError(label)
  print('PASS',label,flush=True)
def get_mail(addr,kind):
  for _ in range(30):
    status,msgs=req(mail,'/api/v1/messages')
    for m in msgs.get('messages',[]):
      if m['Subject']!=kind or addr not in [x['Address'] for x in m['To']]:continue
      _,d=req(mail,'/api/v1/message/'+m['ID'])
      import html
      link=re.search(r'href="([^"]+)"',d['HTML']).group(1)
      return urllib.parse.urlsplit(html.unescape(link))
    time.sleep(.25)
  raise RuntimeError('No matching fixture email')
def section(o,locale,kind):
  check(o.netloc==urllib.parse.urlsplit(origin).netloc and o.path==f'/{locale}/member/confirm','exact locale callback')
  d=dict(urllib.parse.parse_qsl(o.query))
  check(d.get('type')==kind and len(d.get('token_hash',''))>=30,'explicit type and token hash')
  return d
def auth(addr,pw):return req(base,'/token?grant_type=password',{'email':addr,'password':pw})
pw=secrets.token_urlsafe(32)+'aA1!'
pw2=secrets.token_urlsafe(32)+'aA1!'
members=[]
for name,locale in [('a','fr'),('b','nl')]:
  addr=f'{name}@lisiaro.example.test'
  callback=origin+f'/{locale}/member/confirm'
  sc,body=req(base,'/signup?'+urllib.parse.urlencode({'redirect_to':callback}),{'email':addr,'password':pw})
  check(sc==200 and not body.get('access_token'), f'{name.upper()} signup without session')
  check(auth(addr,pw)[0]!=200, f'{name.upper()} blocked before confirmation')
  o=get_mail(addr,'Lisiaro Fixture Confirm')
  details=section(o,locale,'email')
  sc,body=req(base,'/verify',details)
  check(sc==200 and bool(body.get('access_token')) and body['user']['email']==addr and bool(body['user'].get('email_confirmed_at')),f'{name.upper()} real SMTP + confirmation POST')
  check(req(base,'/verify',details)[0]!=200,'confirmation replay rejected')
  members.append((addr,body['user']['id'],body['access_token']))
a,b=members
check(a[1]!=b[1],'separate A/B identity')
check(req(base,'/user',token=a[2])[1]['id']==a[1] and req(base,'/user',token=b[2])[1]['id']==b[1],'session bound to its own account')
callback=origin+'/en/member/confirm'
check(req(base,'/recover?'+urllib.parse.urlencode({'redirect_to':callback}),{'email':b[0]})[0]==200,'B recovery requested')
r=section(get_mail(b[0],'Lisiaro Fixture Recovery'),'en','recovery')
sc,body=req(base,'/verify',r)
check(sc==200 and body['user']['id']==b[1],'B recovery POST resolves B only')
check(req(base,'/user',{'password':pw2},token=body['access_token'],method='PUT')[0]==200,'B updates password')
check(req(base,'/verify',r)[0]!=200,'recovery replay rejected')
check(auth(b[0],pw)[0]!=200 and auth(b[0],pw2)[0]==200 and auth(a[0],pw)[0]==200,'B old password rejected, B new works, A unchanged')
