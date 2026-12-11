from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.report_routes import router as report_router

app = FastAPI(title="ReportIQ API", version="1.0.0", description="Technical report generation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://reportiq-365n.onrender.com",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(report_router, prefix="/api")

@app.get("/")
def root():
    return {"name": "ReportIQ API", "status": "running"}

@app.get("/health")
def health():
    return {"status": "healthy"}
