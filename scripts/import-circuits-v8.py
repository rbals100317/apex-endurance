"""Build playable centerlines from credited open geographic data.

Usage: python scripts/import-circuits-v8.py OPENTRACKDATA_DIR F1_CIRCUITS_DIR
The derived layout database is ODbL 1.0. Heights are smoothed terrain estimates,
not surveyed road elevations; horizontal distance is calibrated to the layout.
"""
import json, math, sys, shutil
from pathlib import Path
import numpy as np
import networkx as nx
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d

otd, f1 = map(Path, sys.argv[1:3])
root = Path(__file__).resolve().parents[1]
configs = [
 ('spa','spa','be-1925','Spa-Francorchamps · 스파',7004,14,'alpine','벨기에 · 오 루주와 아르덴 숲',19),
 ('redbull','red-bull-ring','at-1969','Red Bull Ring · 레드불 링',4318,12,'alpine','오스트리아 · 알프스 초원과 급제동',10),
 ('lemans','le-mans',None,'Circuit de la Sarthe · 르망',13626,13,'alpine','프랑스 · 뮬산 직선과 포르쉐 커브',38),
 ('fuji','fuji',None,'Fuji Speedway · 후지',4563,15,'alpine','일본 · 긴 메인 스트레이트와 후지산',16),
 ('laguna','laguna-seca',None,'Laguna Seca · 라구나 세카',3602,12,'desert','미국 · 코크스크루와 마른 구릉',11),
 ('bathurst','mount-panorama',None,'Mount Panorama · 배서스트',6213,10,'alpine','호주 · 산악 구간과 콘로드 직선',23),
 ('imola','imola','it-1953','Imola · 이몰라',4909,12,'alpine','이탈리아 · 공원과 연속 시케인',19),
 ('portimao','portimao','pt-2008','Portimão · 포르티망',4653,14,'desert','포르투갈 · 능선을 넘는 고속 코너',15),
 ('roadamerica','road-america',None,'Road America · 로드 아메리카',6515,12,'alpine','미국 · 숲과 캐러셀, 긴 직선',14),
]

def distance(a,b): return float(np.linalg.norm(np.asarray(a)[:2]-np.asarray(b)[:2]))

def ring_from_ways(rows, expected):
    """Keep a complete closed way, or choose the main cycle in the OSM graph.
    Nearby endpoints are welded only within 1.5 m; unrelated roads stay separate.
    """
    direct=[r for r in rows if distance(r[0],r[-1])<2 and abs(sum(distance(a,b) for a,b in zip(r,r[1:]))/expected-1)<.07]
    if direct:return max(direct,key=len)
    graph=nx.Graph();coords=[];lookup={}
    for row in rows:
        ids=[]
        for p in row:
            key=tuple(round(float(v),2) for v in p[:2])
            if key not in lookup:lookup[key]=len(coords);coords.append(p)
            ids.append(lookup[key])
        for a,b in zip(ids,ids[1:]):
            if a!=b:graph.add_edge(a,b,weight=distance(coords[a],coords[b]))
    tree=cKDTree(np.array(coords)[:,:2])
    for a,b in tree.query_pairs(1.5):
        graph.add_edge(a,b,weight=distance(coords[a],coords[b]))
    cycles=nx.cycle_basis(graph)
    lengths=[sum(distance(coords[a],coords[b]) for a,b in zip(c,c[1:]+c[:1])) for c in cycles]
    if not lengths:raise RuntimeError('No closed centerline')
    i=min(range(len(cycles)),key=lambda i:abs(lengths[i]-expected))
    if abs(lengths[i]/expected-1)>.08:raise RuntimeError(f'Incomplete centerline: {lengths[i]:.1f} vs {expected}')
    return [coords[j] for j in cycles[i]]+[coords[cycles[i][0]]]

result={};audits=[]
for key,slug,f1id,name,length,width,environment,description,turns in configs:
    source=json.loads((otd/'data/tracks'/f'{slug}.geojson').read_text())
    lat0,lon0=source['properties']['center'];coslat=math.cos(math.radians(lat0))
    def local(c):return [(c[0]-lon0)*111320*coslat,-(c[1]-lat0)*111320,float(c[2]) if len(c)>2 else 0]
    fs=source['features'];primary=source['properties'].get('primary_group','g0')
    rows=[[local(c) for c in f['geometry']['coordinates']] for f in fs if f['properties'].get('kind')=='track_centerline' and f['properties'].get('group')==primary]
    samples=np.array([p for row in rows for p in row]);tree=cKDTree(samples[:,:2])
    if f1id:
        feature=json.loads((f1/'circuits'/f'{f1id}.geojson').read_text())['features'][0]
        ring=[local(c) for c in feature['geometry']['coordinates']]
        for p in ring:p[2]=float(samples[tree.query(p[:2])[1],2])
    else:ring=ring_from_ways(rows,length)
    ring=np.array(ring)
    if distance(ring[0],ring[-1])<2:ring=ring[:-1]
    # Start at the source start line and drive towards Turn 1.
    starts=[f for f in fs if f['properties'].get('kind')=='start_finish']
    sf=local(starts[0]['geometry']['coordinates']) if starts else ring[0]
    start=int(np.argmin(np.linalg.norm(ring[:,:2]-np.array(sf[:2]),axis=1)));ring=np.roll(ring,-start,axis=0)
    annpath=otd/'pipeline/annotations'/f'{slug}.json'
    ann=json.loads(annpath.read_text()) if annpath.exists() else {'turns':[]}
    first=(ann.get('turns') or [{}])[0]
    if 'lat' in first:
        turn=local([first['lon'],first['lat'],0]);ti=int(np.argmin(np.linalg.norm(ring[:,:2]-np.array(turn[:2]),axis=1)))
        forward=sum(distance(a,b) for a,b in zip(ring[:ti],ring[1:ti+1]));total=sum(distance(a,b) for a,b in zip(ring,np.roll(ring,-1,axis=0)))
        if forward>total*.5:ring=np.concatenate([ring[:1],ring[:0:-1]])
    ring=np.vstack([ring,ring[0]]);ds=np.linalg.norm(np.diff(ring[:,:2],axis=0),axis=1)
    keep=np.r_[True,ds>.1];ring=ring[keep];ss=np.r_[0,np.cumsum(np.linalg.norm(np.diff(ring[:,:2],axis=0),axis=1))]
    n=int(round(length/11));target=np.linspace(0,ss[-1],n,endpoint=False)
    res=np.stack([np.interp(target,ss,ring[:,j]) for j in range(3)],axis=1)
    res[:,2]=gaussian_filter1d(res[:,2],2.0,mode='wrap');res[:,2]-=res[:,2].min()-12
    center=(res[:,:2].min(axis=0)+res[:,:2].max(axis=0))/2;res[:,:2]-=center
    points=np.round(res,3).tolist()
    refs=[f'https://github.com/chendo/opentrackdata/blob/main/data/tracks/{slug}.geojson']
    if f1id:refs.append(f'https://github.com/bacinger/f1-circuits/blob/master/circuits/{f1id}.geojson')
    corners=[]
    for c in ann.get('turns',[]):
        if not all(k in c for k in ['lat','lon']):continue
        p=np.array(local([c['lon'],c['lat'],0]))[:2]-center
        i=int(np.argmin(np.linalg.norm(res[:,:2]-p,axis=1)))
        corners.append({'t':round(i/n,5),'number':str(c['number']),'name':c.get('name') or ('Turn '+str(c['number']))})
    result[key]={'name':name,'environment':environment,'width':width,'referenceLength':length,'description':description,'turns':turns,'points':points,'corners':corners,'sources':refs,'layoutVersion':8}
    audits.append({'key':key,'points':n,'sourcePlanLength':round(float(ss[-1]),1),'targetLength':length,'elevationRange':round(float(np.ptp(res[:,2])),1)})

asset=root/'dist/assets/circuits';asset.mkdir(parents=True,exist_ok=True)
database={'license':'ODbL-1.0','attribution':'Track geometry © OpenTrackData, derived from © OpenStreetMap contributors. Elevation: AWS Terrain Tiles. Selected centerlines © Tomislav Bacinger (MIT).','layouts':result}
(asset/'layouts-v8.json').write_text(json.dumps(database,separators=(',',':'),ensure_ascii=False)+'\n')
(root/'dist/circuit-data-v8.mjs').write_text('// Derived geographic centerlines. ODbL 1.0; see assets/circuits/ATTRIBUTION.md.\nexport const circuitDataV8='+json.dumps(result,separators=(',',':'),ensure_ascii=False)+';\n')
shutil.copy(otd/'ATTRIBUTION.md',asset/'ATTRIBUTION.md');shutil.copy(otd/'LICENSE-DATA',asset/'LICENSE-ODbL.txt');shutil.copy(f1/'LICENSE.md',asset/'LICENSE-MIT.txt')
(asset/'build-audit.json').write_text(json.dumps(audits,indent=2)+'\n')
print(json.dumps(audits,indent=2))
