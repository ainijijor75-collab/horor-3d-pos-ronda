# Unduh aset CC0 Poly Haven yang dipakai main.js. Tidak perlu daftar: dibaca dari muat('nama_model') dan tex('nama_tekstur').
# Cari nama di https://api.polyhaven.com/assets?type=models atau ?type=textures
import json,os,re,subprocess
from concurrent.futures import ThreadPoolExecutor
s=open('main.js').read();M=sorted(set(re.findall(r"\bmuat\(['\"](\w+)['\"]",s)));TX=sorted(set(re.findall(r"\btex\(['\"](\w+)['\"]",s)));print('model:',*M);print('tekstur:',*TX)
def info(n):
    d=subprocess.check_output(['curl','-s','-m','60','https://api.polyhaven.com/files/'+n])
    try:return json.loads(d)
    except ValueError:raise SystemExit(f'aset tidak ditemukan atau jaringan diblokir: {n}')
jobs=[]
for n in M:
    if os.path.exists(f'm/{n}/{n}.gltf'):continue
    g=info(n)['gltf']['1k']['gltf'];jobs.append((g['url'],f'm/{n}/{n}.gltf'))
    for k,v in g['include'].items():
        assert '..' not in k;jobs.append((v['url'],f'm/{n}/{k}'))
for n in TX:
    if all(os.path.exists(f'tex/{n}_{m}.jpg') for m in('Diffuse','nor_gl','Rough')):continue
    d=info(n)
    for m in('Diffuse','nor_gl','Rough'):jobs.append((d[m]['2k']['jpg']['url'],f'tex/{n}_{m}.jpg'))
def get(a):
    if os.path.exists(a[1]):return
    os.makedirs(os.path.dirname(a[1]),exist_ok=True)
    if subprocess.run(['curl','-sfL','--retry','3','-m','200',a[0],'-o',a[1]]).returncode:print('FAIL',a)
with ThreadPoolExecutor(8) as e:list(e.map(get,jobs))
for n in M:
    d=json.load(open(f'm/{n}/{n}.gltf'));print(n,[x.get('name') for x in d['nodes']][:40])
