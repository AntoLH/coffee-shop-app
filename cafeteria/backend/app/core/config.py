from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )

    # Aplicación
    APP_NAME: str = "Cafetería API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Base de datos
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "cafeteria"
    DB_USER: str = "postgres"
    DB_PASSWORD: str = ""

    # CORS, se parsea abajo
    CORS_ORIGINS_STR: str = (
        "http://localhost:8081,"
        "http://localhost:8082,"
        "http://localhost:19006,"
        "http://localhost:3000"
    )

    @property
    def CORS_ORIGINS(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS_STR.split(",") if o.strip()]

    @property
    def DATABASE_URL(self) -> str:
        return (
            f"postgresql+psycopg2://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )


settings = Settings()
