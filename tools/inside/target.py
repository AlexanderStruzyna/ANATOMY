"""target.py : does every muscle branch end in the muscle that its name says? Distance of its end to the original muscle (minus = inside)"""
import sys; from lib import *
import re
T={'mb_bic':'biceps brachii','mb_brach':'^brachialis','mb_tri':'triceps brachii','mb_br':'brachioradialis','mb_ecrl':'carpi radialis longus','mb_pt':'pronator teres','mb_fds':'flexor digitorum superficialis','mb_fcr':'flexor carpi radialis','mb_fcu':'flexor carpi ulnaris','mb_fdp':'flexor digitorum profundus','mb_del':'deltoid','mb_rf':'rectus femoris','mb_vl':'vastus lateralis','mb_vm':'vastus medialis','mb_sar':'sartorius','mb_pec':'pectineus','mb_al':'adductor longus','mb_gr':'gracilis','mb_bfl':'long head of biceps femoris','mb_st':'semitendinosus','mb_sm':'semimembranosus','mb_gm':'medial head of gastrocnemius','mb_gl':'lateral head of gastrocnemius','mb_sol':'soleus','mb_tp':'tibialis posterior','mb_ta':'tibialis anterior','mb_ehl':'extensor hallucis longus','mb_fl':'fibularis longus','mb_anc':'anconeus','mb_ed':'^extensor digitorum$','mb_ecu':'extensor carpi ulnaris','mb_apl':'abductor pollicis longus','mb_epl':'extensor pollicis longus','mb_ei':'extensor indicis','mb_fpl':'flexor pollicis longus','mb_pq':'pronator quadratus','mb_op':'opponens pollicis','mb_adm':'abductor digiti minimi of hand','mb_cb':'coracobrachialis','mb_tmin':'teres minor','mb_sup':'supraspinatus','mb_inf':'infraspinatus','mb_pop':'popliteus','mb_fdl':'flexor digitorum longus','mb_fhl':'flexor hallucis longus','mb_edl':'extensor digitorum longus','mb_fb':'fibularis brevis','mb_vi':'vastus intermedius','mb_ab':'adductor brevis','mb_am':'adductor magnus','mb_oe':'obturator externus','mb_fa':'quadratus plantae|flexor accessorius','mb_ah':'abductor hallucis','mb_fdb':'flexor digitorum brevis','mb_scm':'sternocleidomastoid','mb_trap':'trapezius','mb_obl_s':'obliquus capitis superior','mb_obl_i':'obliquus capitis inferior','mb_lcap':'longus capitis','mb_lcol':'longus colli','mb_rca':'rectus capitis (anterior|lateralis)','mb_levs':'levator scapulae','mb_scal':'scalen','mb_subs':'subscapularis','mb_tmaj':'teres major','mb_rhmaj':'rhomboid major','mb_rhmin':'rhomboid minor','mb_pmajc':'clavicular (part|head) of pectoralis major','mb_pmajs':'sternocostal (part|head) of pectoralis major','mb_pmin':'pectoralis minor','mb_pmaja':'pectoralis major','mb_trilg':'long head of triceps','mb_trilt':'lateral head of triceps','mb_trimd':'medial head of triceps','mb_ecrb':'carpi radialis brevis','mb_sup2':'^supinator','mb_edm':'extensor digiti minimi','mb_epb':'extensor pollicis brevis','mb_pl':'palmaris longus','mb_fdpm':'flexor digitorum profundus','mb_fpbs':'flexor pollicis brevis','mb_lum12':'lumbrical.*hand','mb_lum34':'lumbrical.*hand','mb_addp':'adductor pollicis','mb_addpt':'adductor pollicis','mb_dio':'dorsal interosse.*hand','mb_pio':'palmar interosse','mb_fdmh':'flexor digiti minimi.*hand','mb_odmh':'opponens digiti minimi of hand','mb_fpbd':'flexor pollicis brevis','mb_psoas':'psoas major','mb_iliac':'iliacus','mb_ql':'quadratus lumborum','mb_gmed':'gluteus medius','mb_gmin':'gluteus minimus','mb_tfl':'tensor fasciae latae','mb_gmax':'gluteus maximus','mb_gems':'gemellus superior|superior gemellus','mb_gemi':'gemellus inferior|inferior gemellus','mb_bfs':'short head of biceps femoris','mb_amh':'adductor magnus','mb_plant':'plantaris','mb_ft':'fibularis tertius','mb_edb':'extensor digitorum brevis','mb_ehb':'extensor hallucis brevis','mb_adq':'abductor digiti minimi of foot','mb_fdmf':'flexor digiti minimi.*foot','mb_addho':'adductor hallucis','mb_addht':'adductor hallucis','mb_dif':'dorsal interosse.*foot','mb_pif':'plantar interosse','mb_lumf':'lumbrical.*foot','mb_lumf1':'lumbrical.*foot','mb_fhb':'flexor hallucis brevis'}
N=json.load(open(REPO+'nervous-system/nerves.json'))['nerves']; M=[]
for sim in ('musculoskeletal','nervous-system'):
    m=meta(sim); M+=[p for p in (m['parts'] if isinstance(m,dict) else m) if p['c'] in ('muscle','tendon') and not any(p['id']==q['id'] for q in M)]
cache={}
def tree(ids):
    k=tuple(ids)
    if k not in cache:
        C=[];W=[]
        for i in ids:
            try: t=stl(i)
            except Exception: continue
            c,n=samples(t,90); vol=np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])).sum(); C.append(c); W.append(n if vol>0 else -n)
        cache[k]=(np.concatenate(C),np.concatenate(W)) if C else None
        if cache[k]: cache[k]=(*cache[k],cKDTree(cache[k][0]))
    return cache[k]
def ids(k):
    r=T.get(re.sub('_[RL]$','',k)); sd={'R':'right ','L':'left '}[k[-1]]; other='left ' if sd=='right ' else 'right '; o=[]
    for p in M:
        n=p['n'].lower(); n2=re.sub(r'\b(right|left) ','',n)
        if r and re.search(r,n2) and other not in n: o.append(p['id'])
    return o
def check(N,verb=False):
    bad=[]; seen=0
    for d in N:
        if not d['k'].startswith('mb_'): continue
        i=ids(d['k']); t=tree(i) if i else None
        if not t: print('no muscle for',d['k'],i); continue
        e=np.array(d['pts'][-1],float); dd,j=t[2].query(e,k=8); s=np.sign(((e-t[0][j])*t[1][j]).sum(1)).sum(); v=float(dd[0]*(1 if s>0 else -1)); seen+=1
        if v>-.04: bad.append((round(v,2),d['k'],d['n'],[round(float(x),1) for x in e]))
    return sorted(bad,reverse=True),seen
if __name__=='__main__':
    b,n=check(N); print(n,'branches,',sum(x[0]>.1 for x in b),'end more than 1 mm beside their muscle');
    for x in b:
        if x[0]>.1: print(*x)
