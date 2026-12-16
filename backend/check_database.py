from sqlalchemy import inspect, text

from app.core.database import engine

try:
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    inspector = inspect(engine)
    tables = inspector.get_table_names()

    print("Database connection: SUCCESS")
    print("Available tables:", tables)

    if "parcels" in tables:
        print("Parcels table: CREATED SUCCESSFULLY")
    else:
        print("ERROR: Parcels table not found")

except Exception as error:
    print("Database connection failed:", error)