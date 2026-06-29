from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes, serialization
import hashlib
import base64

_private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
_public_key = _private_key.public_key()


def hash_data(data: str) -> str:
    """Compute SHA-256 hex digest of the given string."""
    return hashlib.sha256(data.encode('utf-8')).hexdigest()


def sign_data(data: str) -> str:
    """RSA-PSS sign data with SHA-256 and return base64-encoded signature."""
    signature = _private_key.sign(
        data.encode('utf-8'),
        padding.PSS(
            mgf=padding.MGF1(hashes.SHA256()),
            salt_length=padding.PSS.MAX_LENGTH,
        ),
        hashes.SHA256(),
    )
    return base64.b64encode(signature).decode('utf-8')


def verify_signature(data: str, signature: str) -> bool:
    """Verify an RSA-PSS signature. Returns True on success, False on any error."""
    try:
        _public_key.verify(
            base64.b64decode(signature),
            data.encode('utf-8'),
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH,
            ),
            hashes.SHA256(),
        )
        return True
    except Exception:
        return False


def generate_receipt_hash(action_id: str, approver: str, timestamp: str) -> str:
    """Generate a deterministic hash for a receipt."""
    return hash_data(f"{action_id}:{approver}:{timestamp}")
