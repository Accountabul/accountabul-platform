import jwt
import requests
from django.conf import settings as SETTINGS
from jwt import PyJWKClient, InvalidTokenError, ExpiredSignatureError
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

from leadgen.common.exception.custom_exception import AuthenticationFailedException
from leadgen.common.exception.error_codes import AuthErrorCodes


class AuthenticationHandler(BaseAuthentication):
    access_token_header = "X-ACCESS-TOKEN"
    id_token_header = "X-ID-TOKEN"

    @staticmethod
    def get_token_from_request(request, token_header):
        token_header_meta_key = "HTTP_" + token_header.upper().replace("-", "_")
        try:
            token = request.META[token_header_meta_key]
            return token
        except KeyError:
            raise AuthenticationFailedException(detail = "token not found in request", code = AuthErrorCodes.TOKEN_NOT_FOUND)

    @staticmethod
    def get_access_token(request):
        return AuthenticationHandler.get_token_from_request(request, AuthenticationHandler.access_token_header)

    @staticmethod
    def get_id_token(request):
        return AuthenticationHandler.get_token_from_request(request, AuthenticationHandler.id_token_header)

    def jwt_decode_token(token):
        header = jwt.get_unverified_header(token)
    
    def authenticate(self, request):
        access_token = AuthenticationHandler.get_access_token(request)
        
        auth0_domain = SETTINGS.AUTH0_DOMAIN
        auth0_audience = SETTINGS.AUTH0_AUDIENCE
        jwks_url = f"https://{auth0_domain}/.well-known/jwks.json"
        
        if not auth0_domain or not auth0_audience:
            raise AuthenticationFailed(
                "Auth0 configuration is missing. Please set AUTH0_DOMAIN and AUTH0_API_AUDIENCE."
            )
        
        try:
            jwk_client = PyJWKClient(jwks_url)
            signing_key = jwk_client.get_signing_key_from_jwt(access_token)
            
            # Decode and validate the JWT
            payload = jwt.decode(
                access_token,
                signing_key.key,
                algorithms=["RS256"],
                audience=auth0_audience
            )
            return payload, None
            
            """
            # Decode the unverified header to extract the Key ID (kid)
            unverified_header = jwt.get_unverified_header(token)
            if "kid" not in unverified_header:
                raise AuthenticationFailed("Token header missing 'kid' claim.")

            # Fetch the JWKS
            response = requests.get(jwks_url, timeout=5)
            response.raise_for_status()  # Raise an exception for non-200 responses
            jwks = response.json()

            # Find the appropriate key
            public_key = None
            for jwk in jwks.get("keys", []):
                if jwk["kid"] == unverified_header["kid"]:
                    public_key = jwt.algorithms.RSAAlgorithm.from_jwk(json.dumps(jwk))
                    break

            if public_key is None:
                raise AuthenticationFailed("Public key not found.")

            # Decode and verify the token
            payload = jwt.decode(
                token,
                public_key,
                algorithms=["RS256"],
                audience=auth0_audience,
                issuer=f"https://{auth0_domain}/"
            )

            # Return the payload (user info) and None (for the auth backend)
            return payload, None
            """

        # Move this code to end abd uncomment raise, once the tenant is ready
        except Exception as e:
            return None, None
            # raise AuthenticationFailed("Token verification failed")
        except requests.exceptions.RequestException as e:
            raise AuthenticationFailed(f"Failed to fetch JWKS")
        except ExpiredSignatureError:
            raise AuthenticationFailed("Token verification failed: Token has expired.")
        except InvalidTokenError:
            raise AuthenticationFailed("Token verification failed.")
