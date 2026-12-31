# naskah.json + suara/dur.json -> jadwal.json (semua waktu dalam detik), out/c.ass (teks layar)
# Waktu boleh angka, nama kunci ("kaget+2"), atau rumus: "n3" (awal narasi ke-3, mulai dari 0), "n3.akhir+0.4", "n3@0.6" (60% isi narasi), "akhir-2"
import json,re,os
J=json.load(open('naskah.json'));DJ=json.load(open('suara/dur.json'));D=DJ['dur'];AM=DJ.get('keras',{});N=J['narasi'];assert len(D)==len(N),'jalankan suara.py dulu'
S=[];t=0
for n,d in zip(N,D):
    t+=n.get('jeda',.5);S.append(round(t,3));t+=d
T=round((t+J.get('ekor',.25))*30)/30
K={}
def W(x):
    if isinstance(x,(int,float)):return float(x)
    q=re.fullmatch(r'([A-Za-z_]\w*)\s*([+-]\s*[\d.]+)?',x.strip())
    if q and q[1] in K:return round(K[q[1]]+float((q[2] or '0').replace(' ','')),3)
    m=re.fullmatch(r'(akhir|n(\d+)(?:\.akhir|@([\d.]+))?)\s*([+-]\s*[\d.]+)?',x.strip());assert m,f'waktu salah: {x}'
    if m[1]=='akhir':b=T
    else:
        i=int(m[2]);b=S[i]+(D[i] if '.akhir' in m[1] else D[i]*float(m[3] or 0))
    return round(b+float((m[4] or '0').replace(' ','')),3)
for k,v in J.get('kunci',{}).items():K[k]=W(v)
X=W
E=[{k:(X(v) if k in('t','dari','sampai') else v) for k,v in e.items()} for e in J.get('efek',[])]
A={k:[[X(a),b] for a,b in v] for k,v in J.get('suasana',{}).items()}
VI={k:[[X(a),b] for a,b in v] for k,v in J.get('visual',{}).items()}
BOLEH='blur pantulan bayangan lensa kulit silau kabut glitch grain'.split();assert all(k in BOLEH for k in VI),f'efek visual tidak dikenal, pilih dari {BOLEH}'
HP=J.get('hp')   # isi layar HP: semua waktu dihitung dari kunci
if HP:
    for o in HP['obrolan'].values():o['isi']=sorted(([X(q[0]),q[1],q[2]]+([X(q[3])] if len(q)>3 else []) for q in o['isi']),key=lambda q:q[0])
    for k in('buka','jam','baterai'):
        if k in HP:HP[k]=[[X(a),b] for a,b in HP[k]]
    if 'mati' in HP:HP['mati']=X(HP['mati'])
P=[0]+[round(X(x)*30) for x in J.get('potong',[])]+[round(T*30)];assert P==sorted(set(P)),P
json.dump(dict(T=T,narasi=[dict(mulai=s,dur=d,bisik=bool(n.get('bisik')),tokoh=n.get('tokoh','aku'),teks=n['teks'],keras=AM.get(str(i))) for i,(n,s,d) in enumerate(zip(N,S,D))],kunci={**K,'end':T},efek=E,suasana=A,visual=VI,hp=HP,musik=J.get('musik',{}) | {'putus':[[X(a),X(b)] for a,b in J.get('musik',{}).get('putus',[])]},segmen=[[a,b] for a,b in zip(P,P[1:])]),open('jadwal.json','w'),indent=1)
f=lambda s:f'{int(s//3600)}:{int(s//60)%60:02}:{s%60:05.2f}'
o='[Script Info]\nPlayResX:1080\nPlayResY:1920\nWrapStyle:0\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: A,Poppins,64,&H00FFFFFF,&H0,&H00000000,&H90000000,1,0,0,0,100,100,0,0,1,5,3,8,60,60,980,1\nStyle: W,Poppins,50,&H00FFFFFF,&H0,&H00000000,&HA0000000,1,1,0,0,100,100,1,0,1,5,4,8,60,60,980,1\nStyle: B,Poppins,50,&H00FFFFFF,&H0,&H00000000,&H90000000,1,0,0,0,100,100,0,0,1,5,3,8,60,60,110,1\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n'
def potong(s):   # per kalimat, lalu dibagi rata maks +-36 huruf per kartu; lebih suka putus di koma
    out=[]
    for k in re.findall(r'[^.?!]+[.?!]*\S*',s):
        k=k.strip();w=k.split()
        if not w:continue
        def bagi(w):
            c=' '.join(w)
            if len(w)<2 or (len(c)<=36 and not(len(c)>26 and any(x.endswith(',') for x in w[:-1]))):return [c]
            i=min(range(1,len(w)),key=lambda i:abs(len(' '.join(w[:i]))-len(' '.join(w[i:])))-(22 if w[i-1].endswith(',') else 0));return bagi(w[:i])+bagi(w[i:])
        out+=bagi(w)
    return out
def baris(c):
    if len(c)<=21:return c
    w=c.split();i=min(range(1,len(w)),key=lambda i:abs(len(' '.join(w[:i]))-len(' '.join(w[i:]))));return ' '.join(w[:i])+'\\N'+' '.join(w[i:])
for i,(n,s,d) in enumerate(zip(N,S,D)):
    ks=n.get('layar') or potong(n['teks']);ks=[ks] if isinstance(ks,str) else ks;tot=sum(len(k)+4 for k in ks);p=s
    nx=S[i+1] if i+1<len(S) else T
    for j,k in enumerate(ks):
        q=p+d*(len(k)+4)/tot;e=q if j<len(ks)-1 else min([q+.4,nx-.02,T-.02]+[c/30 for c in P[1:-1] if c/30>=q-.05]);b=baris(k)
        b=({'sari':'{\\c&H6BFF7C&}','ibu':'{\\c&HB4E6FF&}','rani':'{\\c&HFFD9A8&}','penumpang':'{\\c&H8C8CFF&}','kamu_ucap':'{\\c&H6BFF7C&}','rani':'{\\c&H9DFFB4&}'}.get(n.get('tokoh'),''))+b
        for h in n.get('sorot',[]):b=re.sub(re.escape(h),lambda m:'{\\c&H4FC3FF&}'+m[0]+'{\\c&HFFFFFF&}',b)
        a=0 if i==0 and j==0 and s<=.6 and not J.get('layar_tambahan') else p
        o+=f"Dialogue: 0,{f(a)},{f(e)},{'W' if n.get('bisik') else 'A'},,0,0,0,,{{\\fad({0 if i==0 and j==0 else 70},60)}}{b}\n";p=q
for x in J.get('layar_tambahan',[]):   # teks tanpa narasi, mis. TOK TOK TOK
    o+=f"Dialogue: 1,{f(X(x['dari']))},{f(X(x['sampai']))},B,,0,0,0,,{{\\fad(0,70)\\t(0,90,\\fscx112\\fscy112)\\t(90,200,\\fscx100\\fscy100)}}{x['teks']}\n"
os.makedirs('out',exist_ok=True);open('out/c.ass','w').write(o.replace('@A',str(J.get('teks_atas',350))))
print(f'durasi {T:.1f} dtk, {round(T*30)} frame');[print(i,s,n['teks']) for i,(s,n) in enumerate(zip(S,N))];print(K)
if T>58:print('PERINGATAN: hampir atau lebih dari 60 detik')
