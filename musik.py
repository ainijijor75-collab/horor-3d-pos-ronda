# Musik latar dari kode; panjang dan titik hening ikut jadwal.json.
# naskah.json > musik: gaya gamelan|kotak_musik|dengung, benih (angka, melodi beda), keras (1=normal), putus [[dari,sampai]]
import numpy as np,soundfile as sf,json
from scipy.signal import butter,sosfilt,fftconvolve
J=json.load(open('jadwal.json'));Mu=J['musik'];sr=48000;T=J['T'];N=int(T*sr);R=np.random.default_rng(Mu.get('benih',11));L=N+8*sr;mx=np.zeros((L,2))
P=[0,120,258,539,675,785,943]          # pelog (sen), sengaja tidak pas tangga nada Barat
def hz(n,o):return 146.8*2**(P[n-1]/1200+o)
def bilah(f,d=3.2):                      # bilah logam: parsial inharmonis + ombak (dua bilah selisih ~3 Hz)
    k=np.arange(int(d*sr))/sr;x=0
    for r,g,q in((1,1,1.3),(2.76,.32,3.2),(5.4,.12,7),(8.9,.05,13)):
        if f*r<16000:x=x+g*(np.sin(2*np.pi*f*r*k)+.8*np.sin(2*np.pi*(f*r+3.1)*k+1))*np.exp(-k*q)
    x+=sosfilt(butter(2,[900,3500],'band',fs=sr,output='sos'),R.normal(size=len(k)))*np.exp(-k*90)*.25
    return x*np.minimum(k/.003,1)
def gong(f=58,d=7):
    k=np.arange(int(d*sr))/sr;w=1+.006*np.sin(2*np.pi*2.1*k)*np.exp(-k*.4)
    return sum(g*np.sin(2*np.pi*np.cumsum(f*r*w)/sr+i)*np.exp(-k*q) for i,(r,g,q) in enumerate(((1,1,.55),(1.03,.6,.6),(1.52,.45,1),(2.01,.5,.9),(2.74,.25,1.7),(3.9,.12,2.8))))*np.minimum(k/.02,1)
def suling(f0,f1,d):
    k=np.arange(int(d*sr))/sr;f=np.interp(k,[0,.12,d*.6,d],[f0*.96,f0,f0,f1])*(1+.011*np.sin(2*np.pi*5.1*k)*np.minimum(k/.8,1))
    ph=2*np.pi*np.cumsum(f)/sr;e=np.sin(np.pi*np.minimum(k/d,1))**.6
    b=sosfilt(butter(2,[f0*.8,f0*3],'band',fs=sr,output='sos'),R.normal(size=len(k)))
    return (np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+.35*b)*e
def add(x,at,g,pan=0):
    i=int(at*sr);x=x[:L-i];mx[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2);mx[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
def kotak(f,d=2.4):                      # kotak musik tua: nada tinggi tipis, sedikit goyang
    k=np.arange(int(d*sr))/sr;w=1+.004*np.sin(2*np.pi*.9*k);ph=2*np.pi*np.cumsum(f*w)/sr
    return (np.sin(ph)+.35*np.sin(3.01*ph)*np.exp(-k*6)+.15*np.sin(6.3*ph)*np.exp(-k*14))*np.exp(-k*2.2)*np.minimum(k/.002,1)
gaya=Mu.get('gaya','gamelan');putus=sorted(Mu['putus']);sela=lambda s:any(a-.05<=s<b for a,b in putus)
cut=[p[0] for p in putus if p[0]<T-3];s=.3;n=int(R.integers(3,6));batas=cut[0] if cut else T
while s<T-.3 and gaya!='dengung':
    rapat=s>batas-3.4 and s<batas                 # makin rapat menjelang hening pertama
    n=int(np.clip(n+R.choice([-2,-1,-1,1,1,2]),1,7))
    if not sela(s):
        if gaya=='kotak_musik':add(kotak(hz(n,2)*(1+R.uniform(-.008,.008))),s,(.16 if rapat else .24),R.uniform(-.4,.4))
        else:add(bilah(hz(n,2 if rapat else 1)*(1+R.uniform(-.006,.006))),s+R.uniform(-.02,.02),(.14 if rapat else .22),R.choice([-1,1])*R.uniform(.2,.5))
    s+=(max(.28,(batas-s)*.26) if rapat else R.choice([1.2,1.3,1.3,.65] if gaya=='gamelan' else [.55,.55,1.1,1.65]))
G=[.05]+[x for x in np.arange(9,T-4,9.0)]+[X for p in putus for X in [p[1]] if X<T-1]
for g in G:
    if not sela(g):add(gong(),g,.36 if gaya!='kotak_musik' else .18)
if gaya=='gamelan':
    s=8.5
    while s<T-4:
        a,b=R.integers(1,6,2)
        if not sela(s) and not sela(s+3):add(suling(hz(a,2),hz(b,2),3.2),s,.10,.25)
        s+=R.uniform(4,6.5)
k=np.arange(int(2.2*sr))/sr;ir=np.stack([R.normal(size=len(k))*np.exp(-k*2.6) for _ in(0,1)],1);ir=sosfilt(butter(1,[200,3200],'band',fs=sr,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
mx=mx+.55*np.stack([fftconvolve(mx[:,c],ir[:,c])[:L] for c in(0,1)],1)
t=np.arange(L)/sr;e=np.ones(L)           # hening total di rentang "putus"
for a,b in putus:e*=1-np.clip(np.minimum((t-a)/.1,(b-t)/.02),0,1)
mx*=e[:,None]
tail=mx[N:].copy();mx=mx[:N];mx[:len(tail)]+=tail*np.exp(-np.arange(len(tail))/sr*.8)[:,None]  # ekor disambung ke awal: loop mulus
mx*=.032*Mu.get('keras',1)/np.sqrt((mx[:int(min(T,20)*sr)]**2).mean());sf.write('out/musik.wav',mx,sr);print('puncak',abs(mx).max().round(3))
