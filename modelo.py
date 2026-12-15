import sqlite3
from pathlib import Path

RUTA_BASE_DATOS = Path(__file__).resolve().with_name("paseadores.db")


def conectar():
    conexion = sqlite3.connect(RUTA_BASE_DATOS)
    conexion.execute("PRAGMA foreign_keys = ON")
    conexion.row_factory = sqlite3.Row
    return conexion


def crear_tablas():
    conexion = conectar()
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS paseadores (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre   TEXT    NOT NULL,
            telefono TEXT    NOT NULL,
            zona     TEXT    NOT NULL,
            precio   INTEGER NOT NULL
        )
    """)


    conexion.execute("""
        CREATE TABLE IF NOT EXISTS mascotas (
            id     INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT    NOT NULL,
            raza   TEXT    NOT NULL,
            edad   INTEGER NOT NULL,
            dueno  TEXT    NOT NULL
        )
    """)
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS citas (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            mascota_id  INTEGER NOT NULL,
            paseador_id INTEGER NOT NULL,
            fecha       TEXT    NOT NULL,
            estado      TEXT    NOT NULL DEFAULT 'pendiente',
            FOREIGN KEY (mascota_id)  REFERENCES mascotas(id),
            FOREIGN KEY (paseador_id) REFERENCES paseadores(id)
        )
    """)
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS calificaciones (
            id              INTEGER PRIMARY KEY AUTOINCREMENT,
            cita_id         INTEGER NOT NULL UNIQUE,
            puntuacion      INTEGER NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
            comentario      TEXT NOT NULL,
            fecha_creacion  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (cita_id) REFERENCES citas(id)
        )
    """)
    conexion.close()



def guardar_paseador(nombre,telefono,zona,precio):
    conexion=conectar()
    cursor= conexion.execute("INSERT INTO paseadores(nombre,telefono,zona,precio) VALUES(?,?,?,?)",
    (nombre,telefono,zona,precio))
    conexion.commit()
    conexion.close()
    return cursor.lastrowid


def consultar_paseadores_modelo():
    conexion=conectar()
    registro_paseadores=conexion.execute("SELECT * FROM  paseadores").fetchall()
    conexion.close()
    lista_paseadores=[]
    for rp in registro_paseadores:
        lista_paseadores.append(dict(rp))
    return lista_paseadores


def consultar_paseador_modelo(id):
    conexion=conectar()
    registro_paseador=conexion.execute("SELECT * FROM paseadores WHERE id = ?",
                                       (id,)).fetchone()
    conexion.close()
    if registro_paseador is None:
        return None
    return dict(registro_paseador)



def actualizar_paseador_modelo(id,nombre,telefono,zona,precio):
    conexion=conectar()
    conexion.execute("UPDATE paseadores SET nombre=?,telefono=?,zona=?,precio=? WHERE id=?",
                     (nombre,telefono,zona,precio,id))

    conexion.commit()
    conexion.close()

def eliminar_paseador_modelo(id):
    conexion=conectar()
    conexion.execute("DELETE FROM calificaciones WHERE cita_id IN (SELECT id FROM citas WHERE paseador_id=?)",
                     (id,))
    conexion.execute("DELETE FROM citas WHERE paseador_id=?",
                     (id,))
    conexion.execute("DELETE FROM paseadores WHERE id=?",
                         (id,))
    conexion.commit()
    conexion.close()



#MASCOTAS


def guardar_mascota(nombre,raza,edad,dueno):
    conexion=conectar()
    cursor= conexion.execute("INSERT INTO mascotas(nombre,raza,edad,dueno) VALUES(?,?,?,?)",
    (nombre,raza,edad,dueno))
    conexion.commit()
    conexion.close()
    return cursor.lastrowid


def consultar_mascotas_modelo():
    conexion=conectar()
    registro_mascotas=conexion.execute("SELECT * FROM  mascotas").fetchall()
    conexion.close()
    lista_mascotas=[]
    for rm in registro_mascotas:
        lista_mascotas.append(dict(rm))
    return lista_mascotas




def consultar_mascota_modelo(id):
    conexion=conectar()
    registro_mascota=conexion.execute("SELECT * FROM mascotas WHERE id = ?",
                                       (id,)).fetchone()
    conexion.close()
    if registro_mascota is None:
        return None
    return dict(registro_mascota)

def actualizar_mascota_modelo(id,nombre,raza,edad,dueno):
    conexion=conectar()
    conexion.execute("UPDATE mascotas SET nombre=?,raza=?,edad=?,dueno=? WHERE id=?",
                     (nombre,raza,edad,dueno,id))

    conexion.commit()
    conexion.close()

def eliminar_mascota_modelo(id):
    conexion=conectar()
    conexion.execute("DELETE FROM calificaciones WHERE cita_id IN (SELECT id FROM citas WHERE mascota_id=?)",
                     (id,))
    conexion.execute("DELETE FROM citas WHERE mascota_id=?",
                     (id,))
    conexion.execute("DELETE FROM mascotas WHERE id=?",
                         (id,))
    conexion.commit()
    conexion.close()
    
def guardar_cita(mascota_id,paseador_id,fecha):
    conexion=conectar()
    cursor= conexion.execute("INSERT INTO citas(mascota_id,paseador_id,fecha) VALUES(?,?,?)",
    (mascota_id,paseador_id,fecha))
    conexion.commit()
    conexion.close()
    return cursor.lastrowid

def consultar_citas_modelo():
    conexion=conectar()
    registro_citas=conexion.execute("""
                    SELECT citas.id,citas.fecha,citas.estado,
                            mascotas.nombre As mascota,
                            mascotas.dueno As dueno,
                            paseadores.nombre As paseador
                    FROM  citas
                    JOIN mascotas ON citas.mascota_id = mascotas.id
                    JOIN paseadores ON citas.paseador_id= paseadores.id """).fetchall()
    conexion.close()
    lista_citas=[]
    for rm in registro_citas:
        lista_citas.append(dict(rm))
    return lista_citas

def consultar_cita_modelo(cita_id):
    conexion=conectar()
    registro_cita=conexion.execute("SELECT * FROM citas WHERE id = ?",
                                       (cita_id,)).fetchone()
    conexion.close()
    if registro_cita is None:
        return None
    return dict(registro_cita)

def eliminar_cita_modelo(cita_id):
    conexion=conectar()
    conexion.execute("DELETE FROM calificaciones WHERE cita_id=?", (cita_id,))
    conexion.execute("DELETE FROM citas WHERE id=?", (cita_id,))
    conexion.commit()
    conexion.close()

def consultar_citas_calificables_modelo():
    conexion=conectar()
    registros=conexion.execute("""
        SELECT citas.id, citas.fecha,
               mascotas.nombre AS mascota,
               paseadores.nombre AS paseador
        FROM citas
        JOIN mascotas ON citas.mascota_id = mascotas.id
        JOIN paseadores ON citas.paseador_id = paseadores.id
        WHERE date(citas.fecha) <= date('now', '-5 hours')
          AND NOT EXISTS (
              SELECT 1 FROM calificaciones WHERE calificaciones.cita_id = citas.id
          )
        ORDER BY citas.fecha DESC
    """).fetchall()
    conexion.close()
    return [dict(registro) for registro in registros]

def guardar_calificacion_modelo(cita_id, puntuacion, comentario):
    conexion=conectar()
    cursor=conexion.execute(
        "INSERT INTO calificaciones(cita_id,puntuacion,comentario) VALUES(?,?,?)",
        (cita_id,puntuacion,comentario)
    )
    conexion.commit()
    nuevo_id=cursor.lastrowid
    conexion.close()
    return nuevo_id

def consultar_calificaciones_modelo():
    conexion=conectar()
    registros=conexion.execute("""
        SELECT calificaciones.id, calificaciones.cita_id,
               calificaciones.puntuacion, calificaciones.comentario,
               calificaciones.fecha_creacion,
               citas.fecha AS fecha_cita,
               mascotas.nombre AS mascota,
               mascotas.dueno AS dueno,
               paseadores.nombre AS paseador
        FROM calificaciones
        JOIN citas ON calificaciones.cita_id = citas.id
        JOIN mascotas ON citas.mascota_id = mascotas.id
        JOIN paseadores ON citas.paseador_id = paseadores.id
        ORDER BY calificaciones.id DESC
    """).fetchall()
    conexion.close()
    return [dict(registro) for registro in registros]
