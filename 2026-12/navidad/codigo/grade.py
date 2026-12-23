import cv2, numpy as np
# cv2 decodes these clips with the BT.601 matrix; bring them back to BT.709, then grade
def enc(kr,kb): kg=1-kr-kb; return np.array([[kb,kg,kr],[.5,-.5*kg/(1-kb),-.5*kr/(1-kb)],[-.5*kb/(1-kr),-.5*kg/(1-kr),.5]])  # BGR->YCbCr
FIX=np.linalg.inv(enc(.2126,.0722))@enc(.299,.114)
def satm(s): l=np.array([.0722,.7152,.2126]); return np.eye(3)*s+(1-s)*np.tile(l,(3,1))
x=np.arange(256,dtype=float); y=np.clip((x-8)/(208-8),0,1)**0.85; y=y+0.045*np.sin((y-0.5)*2*np.pi)*-1*0+0.05*(y-0.5)*(1-(2*y-1)**2)   # lift + soft S
LUT=np.clip(y*255,0,250).astype(np.uint8)
WB=np.diag([1.0,0.99,1.01])
M=(satm(1.03)@WB).astype(np.float32); FIXf=FIX.astype(np.float32)
def grade(bgr): return cv2.transform(cv2.LUT(cv2.transform(bgr,FIXf),LUT),M)
def sharp(im,a=.45,r=1.3): return cv2.addWeighted(im,1+a,cv2.GaussianBlur(im,(0,0),r),-a,0)
