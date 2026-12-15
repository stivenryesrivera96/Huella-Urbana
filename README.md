# Paseando mi Mascota

Aplicación web para administrar paseadores, mascotas y citas de paseo, y recoger calificaciones de citas realizadas. El backend usa FastAPI y SQLite; la interfaz está en HTML, CSS y JavaScript sin framework.

## Requisitos

- Python 3.10 o posterior
- FastAPI y Uvicorn

Instala las dependencias si hacen falta:

```bash
python -m pip install fastapi uvicorn
```

## Iniciar la API

Desde la carpeta raíz del proyecto:

```bash
python -m uvicorn main:app --reload
```

La documentación de la API queda disponible en `http://127.0.0.1:8000/docs`.

## Abrir la interfaz

- Interfaz de administración original: abre `vista/index.html`.
- Sitio de presentación y administración: abre `paseando-mi-mascota/index.html` con Live Server o desde el navegador.

La API usa `http://127.0.0.1:8000`. Inicia el backend antes de usar los formularios. La base `paseadores.db` se crea localmente y está excluida de Git para que cada instalación tenga sus propios datos.
