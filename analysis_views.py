"""Project local file descriptions into the three analytical views."""
import numpy as np
from scipy.spatial import cKDTree
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD, PCA
from sklearn.cluster import MiniBatchKMeans
from sklearn.preprocessing import normalize
from threadpoolctl import threadpool_limits
from pathlib import Path

def project(entries):
    with threadpool_limits(limits=2):
        return _project(entries)

def _project(entries):
    docs=[]
    for meta,body in entries:
        p=Path(meta['p'])
        docs.append(' '.join([p.as_posix().replace('_',' '),p.stem]*2+meta['tags'][:15]+[body[:2400], 'document']))
    n=len(docs)
    if n<3:return [[i,0,0,0,0,[0]] for i in range(n)]
    tf=TfidfVectorizer(max_features=12000,sublinear_tf=True,dtype=np.float32)
    data=tf.fit_transform(docs)
    if data.shape[1]<2:return [[0,0,0,0,0,[0]] for _ in docs]
    dim=min(20,n-1,data.shape[1])
    z=normalize(TruncatedSVD(dim,random_state=3,n_iter=4).fit_transform(data))
    axes=PCA(n_components=2).fit_transform(z)
    radius=np.linalg.norm(z-z.mean(axis=0),axis=1)
    # A Mapper cover on the first two components. Each patch clusters in latent space.
    span=np.maximum(np.ptp(axes,axis=0),1e-6)
    unit=(axes-axes.min(axis=0))/span
    bins=min(9,max(2,int(n**.25)))
    membership=[[] for _ in docs]
    node=0
    for a in range(bins):
        for b in range(bins):
            ids=np.where(np.all(abs(unit*bins-[a+.5,b+.5])<.66,axis=1))[0]
            if not len(ids):continue
            k=min(6,len(ids)//120+1)
            groups=MiniBatchKMeans(k,n_init=1,random_state=17,batch_size=512).fit_predict(z[ids]) if k>1 else np.zeros(len(ids),int)
            for i,g in zip(ids,groups):membership[i].append((node+int(g),g))
            node+=k
    counts=np.bincount([j for row in membership for j,g in row],minlength=node)
    cluster=np.array([max(row,key=lambda item:counts[item[0]])[0] for row in membership])
    dist=cKDTree(axes).query(axes,k=min(n,16))[0][:,-1]
    # Preserve raw component scores. The client separates coincident points.
    return [[round(float(x),6),round(float(y),6),round(float(r),6),round(float(d),7),int(c),[j for j,g in row]] for (x,y),r,d,c,row in zip(axes,radius,dist,cluster,membership)]
