import os
import uuid
from werkzeug.utils import secure_filename
from flask import current_app

class StorageService:
    @staticmethod
    def save_file(file, folder=""):
        """
        Saves a file either to local disk or AWS S3 based on configuration.
        Returns the public-accessible URL path/key.
        """
        if not file:
            return None
            
        filename = secure_filename(file.filename)
        # Prevent collisions by prefixing uuid
        unique_filename = f"{uuid.uuid4().hex}_{filename}"
        
        # Check if AWS S3 config is provided
        s3_bucket = current_app.config.get('S3_BUCKET')
        s3_key = current_app.config.get('S3_KEY')
        s3_secret = current_app.config.get('S3_SECRET')
        s3_region = current_app.config.get('S3_REGION')
        
        if s3_bucket and s3_key and s3_secret:
            try:
                import boto3
                from botocore.exceptions import NoCredentialsError
                
                s3_client = boto3.client(
                    's3',
                    aws_access_key_id=s3_key,
                    aws_secret_access_key=s3_secret,
                    region_name=s3_region
                )
                
                s3_path = f"{folder}/{unique_filename}" if folder else unique_filename
                s3_client.upload_fileobj(
                    file,
                    s3_bucket,
                    s3_path,
                    ExtraArgs={'ACL': 'public-read', 'ContentType': file.content_type}
                )
                return f"https://{s3_bucket}.s3.{s3_region}.amazonaws.com/{s3_path}"
            except Exception as e:
                # If S3 upload fails, fallback to local and log warning
                current_app.logger.warning(f"S3 upload failed, falling back to local storage: {e}")
        
        # Local fallback
        local_folder = os.path.join(current_app.config['UPLOAD_FOLDER'], folder)
        os.makedirs(local_folder, exist_ok=True)
        local_path = os.path.join(local_folder, unique_filename)
        
        file.seek(0)
        file.save(local_path)
        
        # Return path that can be served via /uploads/ route
        # e.g., /uploads/license_docs/filename.pdf
        relative_url = f"/uploads/{folder}/{unique_filename}" if folder else f"/uploads/{unique_filename}"
        return relative_url
