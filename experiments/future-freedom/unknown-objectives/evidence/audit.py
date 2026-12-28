"""Independent scoring, source integrity, controls and offline payload checks."""
import json
from hashlib import sha256
from copy import deepcopy
from pathlib import Path
import verify

ROOT = Path(__file__).resolve().parent

def read(name):
    return (ROOT / name).read_bytes()

def load(name):
    return json.loads(read(name))

def same(x, y, what):
    if json.dumps(x, sort_keys=True) != json.dumps(y, sort_keys=True):
        raise ValueError(what)

def manifest(file, names):
    lines = ''.join(sha256(read(name)).hexdigest()+'  '+name+'\n' for name in names)
    same(read(file).decode(), lines, file)

def audit():
    manifest('design.sha256', ['DESIGN.md','FORECAST.md','predictions.json','map.json',
             'sealed.py','forecast.mjs','model.mjs','score.mjs','verify.py','audit.py',
             'lock.mjs','experiment.mjs'])
    manifest('freeze.sha256', ['design.sha256','bounds.json'])
    world, bounds, preds, tasks, obj = map(load, ['map.json','bounds.json','predictions.json',
                                              'briefs.json','results.json'])
    same(obj['seal'],sha256(read('freeze.sha256')).hexdigest(),'commitment')
    seen = {(str(b['stages']), b['finish']) for b in tasks}
    same(len(seen), 144, 'duplicate jobs')
    cases = obj['cases']
    report = verify.verify(world,tasks,bounds,cases)
    roads, dist = verify._network(world)
    controls = [dict(id=name,stages=[[1,s] for s in stops],finish=end)
                for name, stops, end in [('start-tight','L','L'),('ignore','A','A'),
                                          ('late','D','I'),('repeated','ID','I')]]
    perms = [(None,0,'base')] + [(z,a,m) for z,a in world['caches'] for m in world['modes']]
    for spec, row in zip(controls, obj['probes'], strict=True):
        same(spec['id'],row['id'],'control identity')
        costs = verify._optima(world, dist, spec)
        for perm, pair, want in zip(perms,[row['base']]+row['runs'],costs,strict=True):
            same(pair[0],want,'control optimum')
            same(verify._replay(roads,'A',spec,perm,pair[1],spec['id']),want,'control replay')
    def gains(row):
        return [row['base'][0]-r[0] for r in row['runs']]
    c0,c1,c2,c3 = map(gains,obj['probes'])
    control_pass = sum([c0[0]==8, not any(c1), (c2[6],c2[7])==(0,9), c3[-2:]==[9,13]])
    table = list(map(gains,cases))
    lengths = [sum(q for q,_ in task['stages'])+1 for task in tasks]
    wrong = sum(not 0 <= gain <= bd['byLeg'][t-1] for t,row in zip(lengths,table)
                for gain,bd in zip(row,bounds))
    above = sum(val>cap for row in table for val,cap in zip(row[::3],[8,5,4]))
    profiles = []
    for bd, col in zip(bounds,zip(*table)):
        groups = []
        for start in [None,0,36,72,108]:
            rows = col if start is None else col[start:start+36]
            family = None if start is None else tasks[start]['family']
            excess = []
            for price in range(13):
                # For each task let a clairvoyant choose the cheaper option.
                losses = [(max(0,g-price), max(0,price-g)) for g in rows]
                skip, keep = map(max,zip(*losses))
                chosen = keep if price < bd['upper']/2 else skip
                excess.append(chosen - min(skip,keep))
            groups.append(dict(family=family,min=min(rows),max=max(rows),
                               helped=len(rows)-rows.count(0),full=rows.count(bd['upper']),
                               excess=excess))
        profiles.append(dict(cache=bd['cache'],mode=bd['mode'],groups=groups))
    primary = [r[0] for r in table]
    subs = [primary[i:i+36] for i in range(0,144,36)]
    values=[wrong,above,control_pass,sum(x>0 for x in primary),primary.count(8),
            sum(0 in group and 8 in group for group in subs),sum(r[7]>4 for r in table),
            sum(any(r[i+1]>bounds[i]['upper'] for i in (1,4,7)) for r in table),
            sum(x>0 for g in profiles[0]['groups'][1:] for x in g['excess']),
            sum(max(col)==b['upper'] for col,b in zip(zip(*table),bounds))]
    verdicts = [{'id':'P'+str(i+1),'value':value,'pass':p['lo']<=value<=p['hi']}
                for i,(p,value) in enumerate(zip(preds,values,strict=True))]
    same(obj['profiles'],profiles,'profile or decision')
    same(obj['verdicts'],verdicts,'forecast verdict')
    text = read('evidence.js').decode()
    prefix='window.SURVEY = '
    if not text.startswith(prefix) or not text.endswith(';\n'):
        raise ValueError('wrapper')
    same(json.loads(text[len(prefix):-2]),dict(world=world,bounds=bounds,predictions=preds,
         briefs=tasks,controls=controls,results=obj),'offline evidence')
    rejects=verify.self_test(world,tasks,bounds,cases)
    for original in (profiles,verdicts):
        modified=deepcopy(original)
        if original is profiles:
            modified[0]['groups'][1]['excess'][0]+=1
        else:
            modified[0]['pass']=not modified[0]['pass']
        try:
            same(modified,original,'corruption')
        except ValueError:
            rejects+=1
        else:
            raise ValueError('accepted altered result')
    report.update(controls=40,priceDecisions=9*5*13,verdicts=len(verdicts),
                  rejectedMutations=rejects,offlinePayload=True)
    print(json.dumps(report))

if __name__=='__main__':
    audit()
