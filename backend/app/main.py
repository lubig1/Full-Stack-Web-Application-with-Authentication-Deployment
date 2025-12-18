from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.settings import settings
from app.db import engine, Base, get_db
from app import schemas
from app.models import User, Item
from app.security import hash_password, verify_password, create_access_token
from app.deps import get_current_user, require_admin

app = FastAPI(title="Full-Stack Auth App (Backend)")

# Create tables (demo-friendly; production should use Alembic migrations)
Base.metadata.create_all(bind=engine)

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/healthz")
def healthz():
    return {"status": "ok"}

# --- Auth ---

@app.post("/auth/register", response_model=schemas.UserResponse)
def register(req: schemas.RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    # Demo rule: first user becomes admin (easy to test RBAC)
    is_first = db.query(User).count() == 0
    role = "admin" if is_first else "user"

    user = User(email=req.email, password_hash=hash_password(req.password), role=role)
    db.add(user)
    db.commit()
    db.refresh(user)
    return schemas.UserResponse(id=user.id, email=user.email, role=user.role)

@app.post("/auth/login", response_model=schemas.TokenResponse)
def login(req: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(subject=user.email, role=user.role)
    return schemas.TokenResponse(access_token=token, role=user.role)

@app.get("/me", response_model=schemas.UserResponse)
def me(user: User = Depends(get_current_user)):
    return schemas.UserResponse(id=user.id, email=user.email, role=user.role)

# --- Items (CRUD) ---

@app.get("/items", response_model=list[schemas.ItemResponse])
def list_items(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.query(Item).filter(Item.owner_id == user.id).order_by(Item.id.desc()).all()
    return [schemas.ItemResponse(id=i.id, title=i.title, body=i.body, owner_id=i.owner_id) for i in items]

@app.post("/items", response_model=schemas.ItemResponse)
def create_item(req: schemas.ItemCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = Item(title=req.title, body=req.body, owner_id=user.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return schemas.ItemResponse(id=item.id, title=item.title, body=item.body, owner_id=item.owner_id)

@app.delete("/items/{item_id}")
def delete_item(item_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id, Item.owner_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"ok": True}

# --- Admin-only example ---
@app.get("/admin/users", dependencies=[Depends(require_admin)])
def list_users(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.id.asc()).all()
    return [{"id": u.id, "email": u.email, "role": u.role} for u in users]
