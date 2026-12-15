from fastapi import FastAPI, Body
from fastapi.middleware.cors import CORSMiddleware
import modelo
import controlador


app = FastAPI()
app.add_middleware(CORSMiddleware,allow_origins=["*"],allow_methods=["*"],allow_headers=["*"])
modelo.crear_tablas()

@app.post("/paseadores")
def crear_paseador(datos:dict = Body()):
    return controlador.crear_paseador(datos)

@app.get("/paseadores")
def consulta_paseadores():
    return controlador.consultar_paseadores_controlador()

@app.get("/paseadores/{id}")
def consultar_paseador(id: int):
    return controlador.consultar_paseador_controlador(id)

@app.put("/paseadores/{id}")
def actualizar_paseador(id:int, datos:dict=Body()):
    return controlador.actualizar_paseador_controlador(id,datos)


@app.delete("/paseadores/{id}")
def eliminar_paseador(id:int):
    return controlador.eliminar_paseador_controlador(id)



#Mascotas


@app.post("/mascotas")
def crear_mascota(datos:dict = Body()):
    return controlador.crear_mascota(datos)

@app.get("/mascotas")
def consulta_mascotas():
    return controlador.consultar_mascotas_controlador()

@app.get("/mascotas/{id}")
def consultar_mascota(id: int):
    return controlador.consultar_mascota_controlador(id)

@app.put("/mascotas/{id}")
def actualizar_mascota(id:int, datos:dict=Body()):
    return controlador.actualizar_mascota_controlador(id,datos)


@app.delete("/mascotas/{id}")
def eliminar_mascota(id:int):
    return controlador.eliminar_mascota_controlador(id)

@app.post("/citas")
def crear_citas(datos:dict = Body()):
    return controlador.crear_cita_controlador(datos)

@app.get("/citas")
def consultar_citas():
    return controlador.consultar_citas_controlador()
    

@app.get("/citas/{id}")
def consultar_cita(id:int):
    return controlador.consultar_cita_controlador(id)

@app.delete("/citas/{id}")
def eliminar_cita(id: int):
    return controlador.eliminar_cita_controlador(id)

@app.get("/calificaciones/citas")
def consultar_citas_calificables():
    return controlador.consultar_citas_calificables_controlador()

@app.get("/calificaciones")
def consultar_calificaciones():
    return controlador.consultar_calificaciones_controlador()

@app.post("/calificaciones")
def crear_calificacion(datos: dict = Body()):
    return controlador.crear_calificacion_controlador(datos)
