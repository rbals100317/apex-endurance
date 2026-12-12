"""Package editable Blender projects separately from the racing meshes."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

studio = Path('dist/assets/studio')
output = Path('dist/assets/sources')
output.mkdir(exist_ok=True, parents=True)
inputs = Path('model-sources')
manifest = json.loads((studio/'manifest.json').read_text())
originals = {
    'wec_porsche':'https://librecorsa.org/cars/lc-lmdh/model/lc-lmdh.glb',
    'gt3_bmw':'https://librecorsa.org/cars/bmw-m4-gt3/model/bmw-m4-gt3.glb',
    'gt3_amg':'https://librecorsa.org/cars/amg-gt3-evo/model/amg-gt3-evo.glb'
}
for entry in json.loads(Path('scripts/open-model-sources.json').read_text()):
    originals[entry['type']] = entry.get('url') or 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+entry['path']
assert set(originals)==set(manifest['types'])
items = {}
for name, url in originals.items():
    packed = output/(name+'.zip')
    source = inputs/(name+'.blend')
    if not source.stat().st_size: raise ValueError(name)
    with ZipFile(packed,'w',ZIP_DEFLATED,compresslevel=4) as archive:
        archive.write(source,source.name)
        archive.write('dist/MODEL_CREDITS.md','MODEL_CREDITS.md')
        archive.writestr('SOURCE.txt',url+'\n')
    with ZipFile(packed) as archive:
        if archive.testzip(): raise ValueError(name+' failed ZIP verification')
    items[name] = dict(url=url, size=packed.stat().st_size)
(output/'index.json').write_text(json.dumps(items, indent=2)+'\n')
print('Verified Blender packages:',len(items))
