import scene,time,cv2,numpy as np
ims=[]
for t,kw in [(4,{}),(9,{}),(15,dict(dyeP=scene.cam(10.8)[0:3:2],dyeR=1500)),(20,dict(dyeP=(1500,1500),dyeR=9e3)),(24,dict(dyeR=9e3,dawnR=5e3,dawn=1,sun=(540,820,110))),(28.5,dict(dyeR=9e3,dawnR=5e3,dawn=1,sun=(540,820,110)))]:
    a=time.time();im,T=scene.landscape(t,**kw);print(t,time.time()-a,scene.cam(t))
    ims.append(cv2.resize(im,(540,960),interpolation=cv2.INTER_AREA))
cv2.imwrite(scene.S+'t1.png',(np.vstack([np.hstack(ims[:3]),np.hstack(ims[3:])])[...,::-1]*255).astype(np.uint8))
