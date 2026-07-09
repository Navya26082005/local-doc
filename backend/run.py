import os
from app import create_app, db

app = create_app()

if __name__ == '__main__':
    # For development, run on port 5000 with debug auto-reload enabled
    app.run(host='0.0.0.0', port=5000, debug=True)
