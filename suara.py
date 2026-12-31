# Suara orang datang dari luar (TTS atau rekaman pengguna), bukan dibuat di sini.
# Taruh satu file per dialog: suara/n0.mp3, suara/n1.wav, ... (mp3, wav, m4a, ogg; urut dari 0 sesuai naskah.json)
#   python3 suara.py          -> suara/daftar.txt (teks untuk dibacakan), suara/jadi/n*.wav, suara/dur.json
#   python3 suara.py --kunci  -> sesudah render: waktu tidak digeser, suara dipaskan ke durasi lama
# Dialog yang filenya belum ada memakai durasi perkiraan dan tetap hening.
import json,os,subprocess,sys
import numpy as np,soundfile as sf
N=json.load(open('naskah.json'))['narasi'];SR=48000;os.makedirs('suara/jadi',exist_ok=True)
open('suara/daftar.txt','w').write('\n'.join(f"n{i}  [{q.get('tokoh','aku')}{', berbisik' if q.get('bisik') else ''}]  {q['teks']}" for i,q in enumerate(N))+'\n')
kunci='--kunci' in sys.argv;L=json.load(open('suara/dur.json'))['dur'] if kunci else None
if kunci:assert len(L)==len(N),'jumlah dialog berubah, waktu tidak bisa dikunci'
def baca(p,tempo=1.0):
    af='highpass=f=60'+(f',atempo={tempo:.4f}' if tempo>1 else '')
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).copy()
    e=np.convolve(abs(x),np.ones(480)/480,'same');k=np.where(e>max(e.max()*.02,1e-4))[0];assert len(k),f'{p} kosong'
    x=x[max(0,k[0]-960):k[-1]+2400];f=min(240,len(x)//4);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);return x
D=[];kurang=[];AM={}
def keras(x):   # keras suara per 1/30 detik, 0..1, untuk gerak mulut
    n=SR//30;e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x),n)]);return [round(float(min(1,v)),3) for v in (e/max(np.percentile(e,92),1e-4))**.7]
for i,q in enumerate(N):
    p=next((f'suara/n{i}.{e}' for e in('wav','mp3','m4a','ogg') if os.path.exists(f'suara/n{i}.{e}')),None);o=f'suara/jadi/n{i}.wav'
    if not p:
        if os.path.exists(o):os.remove(o)
        kurang.append(i);D.append(L[i] if kunci else round(.4+len(q['teks'])/14.5,3));continue
    x=baca(p);d=len(x)/SR
    if kunci:
        if d>L[i]+.05:
            r=d/L[i];x=baca(p,min(r,1.18));print(f'n{i}: dipercepat {min(r,1.18):.2f}x',' <- masih kepanjangan, minta versi lebih pendek' if r>1.18 else '')
        d=L[i]
    AM[i]=keras(x);sf.write(o,x,SR);D.append(round(d,3));print(f'n{i} {d:.2f} dtk  {q["teks"]}')
json.dump({'dur':D,'keras':AM},open('suara/dur.json','w'))
print('total',round(sum(D),1),'dtk bicara');
if kurang:print('BELUM ADA SUARA:',', '.join(f'n{i}' for i in kurang),'(teksnya di suara/daftar.txt)')
