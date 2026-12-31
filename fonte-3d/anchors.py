import trimesh,numpy as np,json
m=trimesh.load("E:/Claude/Lobo/v2/lobo_guara_v2_leve.glb").geometry["LoboGuara_Corpo"]
R=-1;L=1   # frente = +z, cima = +y => esquerda do animal = +x
A={}
def a(n,t,d): A[n]=(np.array(t,float),np.array(d,float)/np.linalg.norm(d))
for s,(e,f,o,b,n) in ((R,(1,2,3,4,5)),(L,(6,7,8,9,10))):
    a(e,(s*.10,1.15,.42),(s*.35,.1,.9)); a(f,(s*.03,1.08,.45),(s*.45,.8,.5)); a(o,(s*.05,1.03,.49),(s*.7,.4,.6))
    a(b,(s*.08,.96,.42),(s,0,.15)); a(n,(s*.03,.955,.575),(s,.35,.2))
a(15,(R*.08,.95,.29),(R,.15,0));a(16,(R*.12,.78,.10),(R,.1,0));a(17,(R*.12,.76,-.10),(R,.1,0));a(18,(R*.12,.76,-.33),(R,.15,0))
a(19,(R*.05,.68,-.52),(R*.8,.1,-.7))
a(24,(L*.08,.95,.29),(L,.15,0));a(25,(L*.08,.74,.27),(L,0,.5));a(26,(L*.12,.78,.04),(L,.1,0));a(27,(L*.12,.76,-.33),(L,.15,0))
for s,(c,d,mt,md) in ((R,(20,21,22,23)),(L,(28,29,30,31))):
    a(c,(s*.12,.43,-.42),(s,0,0));a(d,(s*.12,.16,-.51),(s,0,0));a(mt,(s*.1,.40,.12),(s,0,0));a(md,(s*.1,.14,.125),(s,0,0))
a(32,(0,.95,.14),(0,1,0));a(33,(0,.9,-.27),(0,1,0))
a(34,(0,.88,.36),(0,-.8,.6));a(35,(0,.55,.17),(0,-1,.25));a(36,(0,.55,-.08),(0,-1,0))
a(37,(R*.065,.52,-.27),(R*.1,-1,.25));a(38,(L*.065,.52,-.27),(L*.1,-1,.25))
for s,dt,pt,dp,pp in ((L,11,14,39,42),(R,12,13,40,41)):
    a(dt,(s*.10,.075,.19),(0,.5,1));a(pt,(s*.103,0,.183),(0,-1,0));a(dp,(s*.14,.075,-.45),(0,.5,1));a(pp,(s*.14,0,-.462),(0,-1,0))
out={}
for n in sorted(A):
    t,d=A[n]; P,_,I=m.ray.intersects_location([t+d*.6],[-d],multiple_hits=True)
    k=np.argmin(np.linalg.norm(P-t,axis=1)); p=P[k]
    # nao pode haver nada do proprio corpo entre o marcador e quem olha de fora
    tampa=sum(np.dot(q-p,d)>.01 for q in P)
    out[n]=[round(float(x),4) for x in p]+[round(float(x),3) for x in d]
    print(n,p.round(3),"dist",round(float(np.linalg.norm(p-t)),3),"n.d",round(float(m.face_normals[I[k]]@d),2),"TAMPADO" if tampa else "")
assert sorted(out)==list(range(1,43))
json.dump(out,open("anchors.json","w"),separators=(",",":"))
