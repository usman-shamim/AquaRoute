"""Independent arithmetic checks for the offline toy example only."""
from pathlib import Path
import heapq
import json
from math import isclose

def read(name):
    return json.loads((Path(__file__).resolve().parents[1]/'fixtures'/(name+'.json')).read_text())

toy = read('toy-graph')
def shortest(blocked):
    start, end = toy['od']
    heap, seen = [(0,start)], set()
    while heap:
        cost, node = heapq.heappop(heap)
        if node == end:
            return cost
        if node in seen:
            continue
        seen.add(node)
        for edge, u, v, seconds in toy['edges']:
            if u == node and edge not in blocked:
                heapq.heappush(heap,(cost+seconds,v))
    return None

def balance(request):
    storm, water = request['storm'], request['water']
    runoff = toy['area_m2']*storm['total_mm']/1000*water['runoff_coefficient']
    captured = min(water['capture_m3'],runoff)
    drained = min(runoff-captured, water['capacity_m3s']*storm['duration_min']*60)
    pond = min(toy['storage_m3'],runoff-captured-drained)
    spill = max(0,runoff-captured-drained-pond)
    return dict(runoff_m3=runoff,captured_m3=captured,drained_m3=drained,
                peak_ponding_m3=pond,end_ponding_m3=pond,spill_m3=spill,
                balance_error_m3=runoff-captured-drained-spill-pond)

for prefix in ['demo','alternative']:
    req = read(prefix+'-request')
    result = read(prefix+'-result')['result']
    for k,v in balance(req).items():
        assert isclose(v,result['water'][k],abs_tol=1e-6), k
    base = shortest([])
    delay = shortest(req['mobility']['closed_edge_ids'])
    pair = result['mobility']['pairs'][0]
    assert (base,delay,delay-base)==(pair['base_s'],pair['scenario_s'],pair['extra_s'])
assert shortest(['bd','cd']) is None
req = read('demo-request')
req['storm']['duration_min']=30
assert balance(req)['end_ponding_m3']==310
req['storm']['duration_min']=60
req['water']['capture_m3']=50
assert balance(req)['end_ponding_m3']==170
req['storm']['total_mm']=0
assert balance(req)['end_ponding_m3']==0
print('PASS   Synthetic water balance, duration, storage, dry case, detour and lost access')
