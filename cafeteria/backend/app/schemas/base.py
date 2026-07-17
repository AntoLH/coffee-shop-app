from pydantic import BaseModel, ConfigDict


class CafeteriaBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)
