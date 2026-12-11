import zipfile, pathlib, re
p=pathlib.Path('model-research')
with zipfile.ZipFile(p/'gt1.zip') as z:
 for i in z.infolist():
  dest=(p/'gt1'/i.filename).resolve()
  if not dest.is_relative_to((p/'gt1').resolve()):raise ValueError('Unsafe archive')
 z.extractall(p/'gt1')
for f in (p/'gt1').rglob('*'):
 if f.suffix in ['.acc','.ac']:
  text=f.read_text(errors='replace')
  print('AC_OBJECTS',f.name, re.findall(r'^name .+$',text,re.M), re.findall(r'^texture .+$',text,re.M)[:12])
 if f.suffix=='.xml':print('CAR_XML',f.read_text(errors='replace'))
