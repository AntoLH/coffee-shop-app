# Backend — Cafetería API

API REST con FastAPI, PostgreSQL y SQLAlchemy.

## Configuración

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate     # Windows
pip install -r requirements.txt
copy .env.example .env     # editar con datos de la BD
alembic upgrade head
python seed.py
uvicorn main:app --reload
```

## Documentación

Ver Swagger en `http://localhost:8000/docs`
