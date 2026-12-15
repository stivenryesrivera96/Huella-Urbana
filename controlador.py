from fastapi import HTTPException
import sqlite3
import modelo

def revisar(datos,campos):
    for campo in campos:
        if campo not in datos:
            raise HTTPException(status_code=400, detail="No hay información "+campo)

def crear_paseador(datos):
    revisar(datos, ["nombre","telefono","zona","precio"])

    nuevo_id=modelo.guardar_paseador(datos["nombre"],datos["telefono"],datos["zona"],datos["precio"])
    return {"mensaje":"Se creo el registro de forma correcta","id":nuevo_id}

def consultar_paseadores_controlador():
    return modelo.consultar_paseadores_modelo()


def consultar_paseador_controlador(id):
    paseador= modelo.consultar_paseador_modelo(id)
    if paseador is None:
        raise HTTPException(status_code=404, detail= "El paseador no se encontro an bd")
    return paseador


def actualizar_paseador_controlador(id, datos):
    revisar(datos, ["nombre","telefono","zona","precio"])
    modelo.actualizar_paseador_modelo(id,datos["nombre"],datos["telefono"],datos["zona"],datos["precio"])
    return {"mensaje":"Datos actualzados"}


def eliminar_paseador_controlador(id):
    modelo.eliminar_paseador_modelo(id)
    return {"mensaje ":"Paseador eliminado"}



#Mascotas

def crear_mascota(datos):
    revisar(datos, ["nombre","raza","edad","dueno"])

    nuevo_id=modelo.guardar_mascota(datos["nombre"],datos["raza"],datos["edad"],datos["dueno"])
    return {"mensaje":"Se creo el registro de forma correcta","id":nuevo_id}

def consultar_mascotas_controlador():
    return modelo.consultar_mascotas_modelo()


def consultar_mascota_controlador(id):
    mascota= modelo.consultar_mascota_modelo(id)
    if mascota is None:
        raise HTTPException(status_code=404, detail= "La mascota no se encontro en la base de datos")
    return mascota




def actualizar_mascota_controlador(id, datos):
    revisar(datos, ["nombre","raza","edad","dueno"])
    modelo.actualizar_mascota_modelo(id,datos["nombre"],datos["raza"],datos["edad"],datos["dueno"])
    return {"mensaje":"Datos actualzados"}


def eliminar_mascota_controlador(id):
    modelo.eliminar_mascota_modelo(id)
    return {"mensaje ":"Mascota eliminada"}

def crear_cita_controlador(datos):
  try:
    revisar(datos,["mascota_id","paseador_id","fecha"])

    nuevo_id=modelo.guardar_cita(datos["mascota_id"],datos["paseador_id"],datos["fecha"])
  except sqlite3.IntegrityError:
    raise HTTPException (status_code=400 ,detail="La mascota o el paseador no estan registrados")

  return{"mensaje":"Cita creada"}

def consultar_citas_controlador():
    return modelo.consultar_citas_modelo()
    
    
def consultar_cita_controlador(id):
    cita= modelo.consultar_cita_modelo(id)
    if cita is None:
        raise HTTPException(status_code=404, detail= "No exite cita con ese id")
    return cita

def eliminar_cita_controlador(id):
    modelo.eliminar_cita_modelo(id)
    return {"mensaje": "Cita eliminada"}

def consultar_citas_calificables_controlador():
    return modelo.consultar_citas_calificables_modelo()

def consultar_calificaciones_controlador():
    return modelo.consultar_calificaciones_modelo()

def crear_calificacion_controlador(datos):
    revisar(datos, ["cita_id", "puntuacion"])
    try:
        cita_id = int(datos["cita_id"])
        puntuacion = int(datos["puntuacion"])
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="La cita y la puntuación deben ser números")

    if puntuacion < 1 or puntuacion > 5:
        raise HTTPException(status_code=400, detail="La puntuación debe estar entre 1 y 5 estrellas")

    citas_calificables = modelo.consultar_citas_calificables_modelo()
    if not any(cita["id"] == cita_id for cita in citas_calificables):
        raise HTTPException(status_code=400, detail="Solo puedes calificar una cita pasada que todavía no tenga calificación")

    comentario = str(datos.get("comentario", "")).strip()
    try:
        nuevo_id = modelo.guardar_calificacion_modelo(cita_id, puntuacion, comentario)
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Esta cita ya tiene una calificación")

    return {"mensaje": "Calificación guardada", "id": nuevo_id}
        
