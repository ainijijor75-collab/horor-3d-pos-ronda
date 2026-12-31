# Suara lengkap dari jadwal.json: suasana, efek, narasi, musik. Tidak ada waktu yang dikunci di sini.
import numpy as np,soundfile as sf,json,os
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
J=json.load(open('jadwal.json'));sr=48000;T=J['T'];N=int(T*sr);t=np.arange(N)/sr;R=np.random.default_rng(3);mx=np.zeros((N,2))
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=sr,output='sos'),x,axis=0)
def lp(x,a,o=2):return sosfilt(butter(o,a,fs=sr,output='sos'),x,axis=0)
def env(ps):return np.interp(t,*zip(*ps))
def add(x,at,g=1,pan=0):
    i=int(at*sr);n=min(len(x),N-i)
    if n<=0:return
    mx[i:i+n,0]+=x[:n]*g*np.sqrt((1-pan)/2)*1.41;mx[i:i+n,1]+=x[:n]*g*np.sqrt((1+pan)/2)*1.41
def nz(n):return R.normal(size=n)
def step():
    n=int(.28*sr);k=np.arange(n)/sr
    return bp(nz(n),70,420)*np.exp(-k*24)*1.3+bp(nz(n),1200,5200)*np.exp(-((k-.05)/.04)**2)*.5+bp(nz(n),500,1500)*np.exp(-((k-.13)/.05)**2)*.35
def creak(up):
    n=int(.62*sr);k=np.arange(n)/sr;f=(95+45*k/.62) if up else (135-40*k/.62)
    ph=np.cumsum(f*(1+.12*np.interp(k,np.linspace(0,.62,24),R.normal(size=24))))/sr;p=(np.diff(np.floor(ph),prepend=0)>0)*1.*R.uniform(.5,1,n)
    x=bp(p,420,900)*3+bp(p,1300,2600)*2;return x*np.sin(np.pi*k/.62)**.7
def knock():
    n=int(.2*sr);k=np.arange(n)/sr;return np.sin(2*np.pi*88*k)*np.exp(-k*32)+bp(nz(n),200,900)*np.exp(-k*60)*.4
def zap(d=.09):
    n=int(d*sr);k=np.arange(n)/sr;return (np.sign(np.sin(2*np.pi*100*k))*.4+bp(nz(n),2000,9000)*1.2)*np.exp(-k*18)
def click():
    n=int(.05*sr);k=np.arange(n)/sr;return bp(nz(n),1500,6000)*np.exp(-k*160)
def boom(d=2.2,f0=75,f1=30):
    n=int(d*sr);k=np.arange(n)/sr;return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-k*7))/sr)*np.exp(-k*2.3)

def env2(n,d=0):
    v=J['suasana'].get(n);return env(sorted(v)) if v else None
def st2(f):
    x=np.stack([f() for _ in(0,1)],1);return x/x.std()
e=env2('hujan')
if e is not None:
    mx+=st2(lambda:bp(nz(N),900,7500)*.5+bp(nz(N),250,900)*.4)*(e*.032)[:,None]
    for _ in range(int(19*T)):
        s=R.uniform(0,T-.1);d=int(R.uniform(.004,.02)*sr);f=R.uniform(900,3800);k=np.arange(d)/sr;add(np.sin(2*np.pi*f*k*(1+6*k))*np.exp(-k*R.uniform(200,500)),s,R.uniform(.006,.035)*e[int(s*sr)],R.uniform(-.9,.9))
e=env2('angin')
if e is not None:
    g=1+.7*np.sin(2*np.pi*.13*t)+.4*np.sin(2*np.pi*.31*t+1);mx+=st2(lambda:bp(nz(N),140,600)+.25*bp(nz(N),600,1400))*(e*g*.02)[:,None]
e=env2('jangkrik')
if e is not None:
    for f,r,p in((4300,2.1,-.6),(4750,1.7,.7),(3900,2.6,.2)):
        x=np.sin(2*np.pi*f*t)*np.clip(np.sin(2*np.pi*28*t),0,1)*(np.sin(2*np.pi*r*t+p*5)>.1);x=lp(x,8000)*e*.010;mx[:,0]+=x*(1-p);mx[:,1]+=x*(1+p)
e=env2('dengung')
if e is not None:
    mx+=(sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*.07*t+i))*g for i,(f,g) in enumerate([(41,.5),(43.3,.4),(61.7,.25),(82.9,.12)]))*e*.15)[:,None]
e=env2('mesin')
if e is not None:   # mesin matic + desis ban di aspal basah
    f=np.convolve(np.interp(t,t[::4800],52+34*e[::4800]),np.ones(9600)/9600,'same');f[:9600]=f[9600];f[-9600:]=f[-9601];ph=2*np.pi*np.cumsum(f*(1+.006*lp(R.normal(size=N),6)*30))/sr
    x=sum(np.sin(h*ph+h)*g for h,g in((.5,.5),(1,1),(1.5,.35),(2,.6),(3,.35),(4,.22),(6,.12)))*(1+.25*np.sin(.5*ph));mx+=(lp(x,520)*e*.014)[:,None]+st2(lambda:bp(nz(N),500,2600))*(e*.010)[:,None]
for q in J['efek']:
    j=q['jenis'];g=q.get('keras',1);a=q.get('t',q.get('dari'));b=q.get('sampai',a)
    if j=='langkah':
        for i,s in enumerate(np.arange(a,b,1/q.get('tempo',1.75))):add(step(),s,.2*g,.25*(-1)**i)
    elif j=='derit':
        for i,s in enumerate(np.arange(a,max(b,a+.01),q.get('tiap',1.25))):add(creak(i%2==0),s,.7*g,.2);add(knock(),s+.28,.22*g,.2)
    elif j=='ketuk':add(knock(),a,.8*g)
    elif j=='listrik':
        for o in(0,.12,.25):add(zap(),a+o,.13*g,-.2)
    elif j=='dengung_listrik':
        x=(np.sign(np.sin(2*np.pi*100*t))*.5+np.sin(2*np.pi*200*t))*env([(a-.01,0),(a,.007*g),(b,.007*g),(b+.01,0)]);mx+=lp(x,1800)[:,None]
    elif j=='klik':add(click(),a,.5*g)
    elif j=='dentum':add(boom(1.8),a,.42*g)
    elif j=='jantung':
        for s in np.arange(a,b,q.get('tiap',.86)):
            add(boom(.35,70,45),s,.42*g);add(boom(.35,70,45),s+.2,.28*g)
    elif j=='napas':
        n=int(sr);k=np.arange(n)/sr;add(bp(nz(n),500,2200)*np.sin(np.pi*np.minimum(k/.75,1))**2,a,.05*g)
    elif j=='tegang':
        x=sum(np.sin(2*np.pi*(f+t*1.5)*t+i) for i,f in enumerate([523,554,587,622]))*env([(a,0),(b,.013*g),(b+.08,0)]);mx+=lp(x,2500)[:,None]
    elif j=='jumpscare':
        add(click(),a-.01,.7*g);add(boom(3,110,28),a,1.0*g);n=int(2.6*sr);k=np.arange(n)/sr
        x=sum(np.sin(2*np.pi*f*k*(1+.004*np.sin(2*np.pi*7*k+i))+2.2*np.sin(2*np.pi*f*1.01*k)) for i,f in enumerate([311,330,466,494,740,784,1109]))/7
        add((x+bp(nz(n),800,7000)*.8*np.exp(-k*9))*np.minimum(k/.006,1)*np.exp(-k*2.1),a,.42*g)
    elif j=='ketuk3':   # tiga ketukan: bahan 'tembok' atau 'kaca', jarak antar ketukan
        for o in range(q.get('kali',3)):
            n=int(.45*sr);k=np.arange(n)/sr
            if q.get('bahan','tembok')=='kaca':x=sum(np.sin(2*np.pi*f*k)*np.exp(-k*c)*b_ for f,c,b_ in((1180,55,.5),(2350,80,.35),(3720,120,.2),(410,45,.5)))+bp(nz(n),2000,7000)*np.exp(-k*300)*.6
            else:x=np.sin(2*np.pi*np.cumsum(118+70*np.exp(-k*60))/sr)*np.exp(-k*26)*1.1+np.sin(2*np.pi*265*k)*np.exp(-k*48)*.45+bp(nz(n),350,1800)*np.exp(-k*85)*.9+bp(nz(n),2500,6000)*np.exp(-k*260)*.5
            add(x,a+o*q.get('jarak',.36),.62*g*(1+.08*o),q.get('pan',0))
            if q.get('bahan','tembok')=='tembok':
                m=int(.7*sr);kk=np.arange(m)/sr;add(bp(nz(m),1800,6500)*np.exp(-kk*7)*(R.random(m)>.985),a+o*q.get('jarak',.36)+.05,.25*g)
    elif j=='petir':
        n=int(4*sr);k=np.arange(n)/sr;x=lp(nz(n),170)*7*np.exp(-k*1.1)*(1+.6*np.sin(2*np.pi*2.3*k+R.uniform(0,6))*np.exp(-k*.6))+bp(nz(n),300,2600)*np.exp(-k*9)*.8
        add(x*np.minimum(k/.02,1),a,.20*g,R.uniform(-.3,.3))
    elif j=='notif':     # dua nada pendek buatan sendiri
        for o,f0 in((0,1318),(.11,1760)):
            n=int(.45*sr);k=np.arange(n)/sr;add((np.sin(2*np.pi*f0*k)+.3*np.sin(2*np.pi*f0*2.76*k)*np.exp(-k*20))*np.exp(-k*11)*np.minimum(k/.002,1),a+o,.15*g,.1)
    elif j=='dering':
        n=int((b-a)*sr);k=np.arange(n)/sr;ny=(k%1.0)<.62;m=np.where((k*9).astype(int)%2==0,988,1245);x=np.sin(2*np.pi*np.cumsum(m)/sr)+.3*np.sin(4*np.pi*np.cumsum(m)/sr);add(lp(x*lp(ny*1.,60),4000),a,.12*g,.1);add(lp(np.sign(np.sin(2*np.pi*165*k))*lp(ny*1.,60),300),a,.07*g)
    elif j=='putus':
        for o in(.05,.4,.75):
            n=int(.2*sr);k=np.arange(n)/sr;add(np.sin(2*np.pi*425*k)*np.minimum(np.minimum(k/.005,1),(.2-k)/.005),a+o,.09*g)
        n=int(.25*sr);add(bp(nz(n),400,3000)*np.exp(-np.arange(n)/sr*18),a,.12*g)
    elif j=='lewat':     # motor papasan, doppler, a = saat paling dekat dikurangi 1,2 dtk
        n=int(2.6*sr);k=np.arange(n)/sr;f=np.interp(k,[0,1.15,1.6,2.6],[118,116,88,86]);ph=2*np.pi*np.cumsum(f)/sr;x=(np.sin(ph)+.6*np.sin(2*ph)+.4*np.sin(3*ph))*.5+bp(nz(n),600,3200)*.7;add(x/(1+((k-1.35)/.16)**2)**.6,a,.14*g,.6)
    elif j=='getar':     # HP bergetar di tangan
        for o in(0,.24):
            n=int(.19*sr);k=np.arange(n)/sr;add(lp(np.sign(np.sin(2*np.pi*158*k))+.3*nz(n),420)*np.sin(np.pi*k/.19)**.4,a+o,.10*g)
    elif j=='ketik':     # n ketukan papan ketik antara dari dan sampai
        for i in range(q['n']):
            n=int(.035*sr);k=np.arange(n)/sr;add((bp(nz(n),900,3800)*np.exp(-k*170)+.5*np.sin(2*np.pi*310*k)*np.exp(-k*120)),a+(b-a)*(i+R.uniform(-.2,.2))/q['n'],.16*R.uniform(.7,1),.1)
    elif j=='bingkai':
        n=int(1.1*sr);k=np.arange(n)/sr;x=bp(nz(n),180,900)*np.exp(-k*28)*1.6+np.sin(2*np.pi*140*k)*np.exp(-k*30)
        for _ in range(26):
            o=R.uniform(0,.5)**1.6;i=int(o*sr);f=R.uniform(2300,7800);x[i:]+=np.sin(2*np.pi*f*k[:n-i])*np.exp(-k[:n-i]*R.uniform(18,60))*R.uniform(.05,.2)*np.exp(-o*3)
        add(x,a,.55*g,-.25)
    else:raise SystemExit('efek tidak dikenal: '+j)
ir=nz(int(.5*sr))*np.exp(-np.arange(int(.5*sr))/sr*11);ir=bp(ir,300,5000);ir/=np.sqrt((ir**2).sum());vo=np.zeros(N)
for i,q in enumerate(J['narasi']):
    if not os.path.exists(f'suara/jadi/n{i}.wav'):continue
    x,r=sf.read(f'suara/jadi/n{i}.wav');x=x.mean(1) if x.ndim>1 else x;gg=np.gcd(sr,r);x=resample_poly(x,sr//gg,r//gg) if r!=sr else x
    x=x/np.sqrt((x[abs(x)>.02]**2).mean());a=int(q['mulai']*sr)
    if q['bisik']:
        rv=fftconvolve(x,ir);y=np.r_[x,np.zeros(len(rv)-len(x))]*.13+rv*.05;m=min(len(y),N-a-40);mx[a:a+m,1]+=y[:m]*1.15;mx[a+28:a+28+m,0]+=y[:m]*.45
    elif q.get('tokoh')=='rani':   # lewat pengeras suara HP
        y=np.tanh(sosfilt(butter(3,[420,3300],'band',fs=sr,output='sos'),x)*1.6)*.19;m=min(len(y),N-a);vo[a:a+m]+=y[:m]
    elif q.get('tokoh')=='penumpang':   # dekat sekali di belakang kepala, sedikit berlapis
        x=sosfilt(butter(2,95,'high',fs=sr,output='sos'),x);d=int(.013*sr);y=np.r_[x,np.zeros(d)]*.135+np.r_[np.zeros(d),lp(x,2600)]*.05;y=np.r_[y,np.zeros(len(ir)-1)]+fftconvolve(y,ir)*.10;m=min(len(y),N-a);vo[a:a+m]+=y[:m]
    elif q.get('tokoh')=='sopir':   # dari dalam helm, sangat dekat
        x=sosfilt(butter(2,70,'high',fs=sr,output='sos'),x);h=nz(int(.06*sr))*np.exp(-np.arange(int(.06*sr))/sr*75);h=bp(h,250,1400);h/=np.sqrt((h**2).sum());y=np.r_[lp(x,3000)*.17,np.zeros(len(h)-1)]+fftconvolve(x,h)*.05;m=min(len(y),N-a);vo[a:a+m]+=y[:m]
    elif q.get('tokoh')=='kamu_ucap':   # suara keluar mulut, terdengar di jalan
        x=sosfilt(butter(2,120,'high',fs=sr,output='sos'),x);y=np.r_[x,np.zeros(len(ir)-1)]*.15+fftconvolve(x,ir)*.028;m=min(len(y),N-a);vo[a:a+m]+=y[:m]
    elif q.get('tokoh')=='sari':   # terdengar dari balik tembok: redam, bergema, agak ke kanan
        y=sosfilt(butter(3,[190,1150],'band',fs=sr,output='sos'),np.r_[x,np.zeros(len(ir)-1)]*.22+fftconvolve(x,ir)*.065);m=min(len(y),N-a);vo[a:a+m]+=y[:m]
    else:
        x=sosfilt(butter(2,85,'high',fs=sr,output='sos'),x);y=np.r_[x,np.zeros(len(ir)-1)]*.16+fftconvolve(x,ir)*.010;m=min(len(y),N-a);vo[a:a+m]+=y[:m]
if os.path.exists('out/musik.wav'):
    y=sf.read('out/musik.wav')[0];assert abs(len(y)-N)<sr/10,'jalankan musik.py lagi';m=min(len(y),N);mx[:m]+=y[:m]
duck=1-.35*np.minimum(1,lp(abs(vo),4)*22);mx*=duck[:,None]
rms=lambda x:np.sqrt((x**2).mean())
for i,q in enumerate(J['narasi']):
    if not q['bisik'] and os.path.exists(f'suara/jadi/n{i}.wav'):
        a=int(q['mulai']*sr);b=a+int(q['dur']*sr);r=20*np.log10(rms(vo[a:b])/rms(mx[a:b]));print(f'narasi {i}: {r:.1f} dB di atas latar',' <- latar kekencangan' if r<5 else '')
mx+=vo[:,None];mx=np.tanh(mx*1.15)/1.05;mx[:240]*=np.linspace(0,1,240)[:,None];mx[-960:]*=np.linspace(1,0,960)[:,None]
sf.write('out/mix.wav',mx,sr);print('puncak',abs(mx).max().round(2),'durasi',T)
