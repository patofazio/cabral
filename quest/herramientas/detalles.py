"""Señales de sonido para Constitución. Requiere NumPy."""
from pathlib import Path
import wave
import numpy as np


root=Path(__file__).resolve().parents[1]
rng=np.random.default_rng(1806)
for nombre,duracion in [('foco',.58),('silbido',.18)]:
    t=np.arange(int(duracion*24000))/24000
    u=t/duracion
    if nombre=='foco':
        fase=2*np.pi*(175*t+95*(1-np.exp(-6*t)))
        onda=(np.sin(fase)+.28*np.sin(fase*2.01))*(1-np.exp(-230*t))*np.exp(-4*u)
    else:
        fase=2*np.pi*(1450*t-2650*t*t)
        onda=(np.sin(fase)*.38+rng.normal(0,.10,len(t)))*np.sin(np.pi*u)**3
    with wave.open(str(root/'sonido'/f'{nombre}.wav'),'wb') as wav:
        wav.setparams((1,2,24000,0,'NONE','NONE'))
        wav.writeframes((onda*21500*(1-u)).astype('<i2').tobytes())
# Síntesis mono para fuentes espaciales. Truenos y tintineo de casquillos.
def escribir(nombre,onda):
    with wave.open(str(root/'sonido'/f'{nombre}.wav'),'wb') as wav:
        wav.setparams((1,2,24000,0,'NONE','NONE'))
        wav.writeframes((np.clip(onda,-1,1)*27500).astype('<i2').tobytes())
t=np.arange(96000)/24000
ruido=rng.normal(size=len(t))
grave=np.convolve(ruido,np.hanning(230)/21,mode='same')
eco=np.convolve(ruido,np.hanning(54)/30,mode='same')
escalon=lambda x: np.maximum(x,0)
def pulso(x):
    return (1-np.exp(-60*escalon(x)))*np.exp(-2.4*escalon(x))
escribir('trueno',(grave+eco)*(.8*pulso(t)+.53*pulso(t-.41)+.46*pulso(t-1.3))*(1-t/4))
t=np.arange(8800)/24000
onda=np.zeros_like(t)
for retraso,vol in [(0,.54),(.123,.26),(.195,.16)]:
    d=escalon(t-retraso)
    onda+=vol*(np.sin(2*np.pi*3190*d)+.5*np.sin(2*np.pi*5230*d))*np.exp(-38*d)
escribir('casquillo',onda)
escribir('furia',(np.sin(2*np.pi*(120*t+460*t*t))+.35*np.sin(2*np.pi*480*t))*np.sin(np.pi*t/t[-1])**2*.5)
