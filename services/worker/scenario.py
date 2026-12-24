"""Execute only the documented synthetic toy dataset, not field observations."""
import json
from pathlib import Path

from engines.water import simulate
from engines.mobility.engine import Edge, Trip, analyze

GRAPH = json.loads((Path(__file__).resolve().parents[2] / 'fixtures/toy-graph.json').read_text())


def run(data):
    water, storm, mobility = data['water'], data['storm'], data['mobility']
    if (data['area_id'], data['dataset_version'], mobility['od_set_id']) != ('toy-01', 'fixture-1', 'toy-ad'):
        raise ValueError('Only toy-01 / fixture-1 / toy-ad is available')
    # The frozen result schema cannot represent unknown drainage; roof connectivity is not supplied.
    if water['capacity_m3s'] is None or water['capture_m3'] != 0:
        raise ValueError('Unknown capacity and capture require an extended contract and connected-roof data')
    if storm['duration_min'] > 10080:
        raise ValueError('Synthetic storm duration is limited to 10080 minutes')
    edges = [Edge(id, u, v, '0', seconds, 3.6) for id, u, v, seconds in GRAPH['edges']]
    basin = {'id': 'toy-01', 'area_m2': GRAPH['area_m2'], 'storage_m3': GRAPH['storage_m3'],
             'runoff_coefficient': water['runoff_coefficient'], 'capacity_m3s': water['capacity_m3s']}
    water_result = simulate([(storm['duration_min'] * 60, storm['total_mm'])], [basin], 60)
    routes = analyze(edges, [Trip('ad', *GRAPH['od'])], dataset_version=data['dataset_version'],
                     closed_edge_ids=mobility['closed_edge_ids'])
    return {
        'status': 'succeeded', 'model_version': 'toy-engines-1', 'dataset_version': data['dataset_version'],
        'source_kind': 'synthetic', 'area_id': data['area_id'],
        'manifest': {'assumptions': ['Uniform rainfall, immediate runoff, 60-second steps',
                                     'Toy edge travel times encoded at 3.6 km/h',
                                     'Road disruptions independently selected; no water-to-road inference'],
                     'uncertainty': {'kind': 'illustrative_scenario', 'calibrated': False}},
        'result': {'water': water_result['basins']['toy-01'], 'mobility': routes, 'inspections': []},
        'warnings': water_result['warnings'] + routes['warnings'] +
                    ['No inspection ranking: the toy dataset has no modeled inspection sites.'],
    }
