import sys,json,re,subprocess,urllib.parse
drug,flt,out=sys.argv[1],sys.argv[2].lower(),sys.argv[3]
def get(u): return subprocess.run(['curl','-s','-m','60',u],capture_output=True,text=True).stdout
j=json.loads(get('https://dailymed.nlm.nih.gov/dailymed/services/v2/spls.json?pagesize=40&drug_name='+urllib.parse.quote(drug)) or '{"data":[]}')['data']
c=[x for x in j if all(w in x['title'].lower() for w in flt.split('+'))] if flt else j
c=[x for x in c if not re.search(r'KIT|HOMEOP|AUTOINJ|CATHFLO|VETERIN| SP \(',x['title'])]

for x in c[:6]:
    t=re.sub(r'<[^>]*>',' ',get('https://dailymed.nlm.nih.gov/dailymed/services/v2/spls/%s.xml'%x['setid']))
    for a,b in [('\u00a0',' '),('\u2009',' '),('\u202f',' '),('\u2013','-'),('\u2212','-'),('\u2014','-'),('\u2265','>='),('\u2264','<='),('\u00b5','mc'),('\u03bc','mc')]: t=t.replace(a,b)
    t=re.sub(r'\s+',' ',t)
    if len(t)>8000 and not re.search(r'Horses|veterinarian|For animal use|Cattle',t):
        open(out,'w').write(t); open(out+'.title','w').write(x['title']); open(out+'.id','w').write(x['setid']); break
