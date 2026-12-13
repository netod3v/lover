import os
import re
import secrets
from urllib.parse import urlencode

import requests
from flask import Blueprint, Response, jsonify, redirect, request, session, url_for
from google.auth.exceptions import GoogleAuthError
from google.auth.transport.requests import Request
from google.oauth2.id_token import verify_oauth2_token


album = Blueprint("album", __name__, url_prefix="/api/album")
DRIVE = "https://www.googleapis.com/drive/v3"
TOKEN = "https://oauth2.googleapis.com/token"
ID = re.compile(r"[A-Za-z0-9_-]+")
MIME = {
    "foto": {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
             ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif"},
    "video": {".mp4": "video/mp4", ".m4v": "video/mp4", ".mov": "video/quicktime",
              ".webm": "video/webm"},
}


def settings():
    return {name: os.environ.get("CANTINHO_" + name, "") for name in (
        "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "DRIVE_REFRESH_TOKEN",
        "DRIVE_FOLDER_ID", "ALBUM_EMAILS", "SITE_ORIGIN", "SESSION_SECRET",
    )}


def allowed(email, config):
    return email in {value.strip().lower() for value in config["ALBUM_EMAILS"].split(",") if value.strip()}


def register(app):
    config = settings()
    if not all(config.values()) or not ID.fullmatch(config["DRIVE_FOLDER_ID"]):
        return False
    app.config.update(
        SECRET_KEY=config["SESSION_SECRET"], SESSION_COOKIE_SECURE=True,
        SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax",
        PERMANENT_SESSION_LIFETIME=86400,
    )
    app.register_blueprint(album)
    return True


def site_origin(config):
    return config["SITE_ORIGIN"].rstrip("/")


@album.before_request
def authorize():
    config = settings()
    if request.method == "POST" and request.headers.get("Origin") != site_origin(config):
        return jsonify(error="Abra o álbum pelo endereço do Cantinho."), 403
    if request.endpoint in {"album.status", "album.login", "album.callback"}:
        return None
    if not allowed(session.get("album_email", ""), config):
        return jsonify(error="Entre com uma conta Google autorizada."), 401


@album.errorhandler(requests.RequestException)
@album.errorhandler(GoogleAuthError)
def google_error(_error):
    return jsonify(error="O Google Drive não respondeu. Tente novamente em instantes."), 502


@album.get("/status")
def status():
    return jsonify(signedIn=allowed(session.get("album_email", ""), settings()))


@album.get("/login")
def login():
    config = settings()
    state = secrets.token_urlsafe(32)
    session["album_state"] = state
    return redirect("https://accounts.google.com/o/oauth2/v2/auth?" + urlencode({
        "client_id": config["GOOGLE_CLIENT_ID"],
        "redirect_uri": site_origin(config) + url_for("album.callback"),
        "response_type": "code", "scope": "openid email", "state": state,
        "nonce": state, "prompt": "select_account",
    }))


@album.get("/callback")
def callback():
    config = settings()
    state = session.pop("album_state", "")
    code = request.args.get("code")
    if not state or not secrets.compare_digest(state, request.args.get("state", "")) or not code:
        return redirect("/?album=login#memorias")
    response = requests.post(TOKEN, data={
        "client_id": config["GOOGLE_CLIENT_ID"], "client_secret": config["GOOGLE_CLIENT_SECRET"],
        "redirect_uri": site_origin(config) + url_for("album.callback"),
        "grant_type": "authorization_code", "code": code,
    }, timeout=10)
    response.raise_for_status()
    try:
        identity = verify_oauth2_token(response.json()["id_token"], Request(), config["GOOGLE_CLIENT_ID"])
    except (KeyError, ValueError):
        return redirect("/?album=login#memorias")
    email = identity.get("email", "").lower()
    if identity.get("nonce") != state or not identity.get("email_verified") or not allowed(email, config):
        return redirect("/?album=conta#memorias")
    session.clear()
    session.permanent = True
    session["album_email"] = email
    return redirect("/#memorias")


@album.post("/logout")
def logout():
    session.clear()
    return "", 204


def drive_headers(config):
    response = requests.post(TOKEN, data={
        "client_id": config["GOOGLE_CLIENT_ID"], "client_secret": config["GOOGLE_CLIENT_SECRET"],
        "refresh_token": config["DRIVE_REFRESH_TOKEN"], "grant_type": "refresh_token",
    }, timeout=10)
    response.raise_for_status()
    return {"Authorization": "Bearer " + response.json()["access_token"]}


@album.get("/media")
def list_media():
    config = settings()
    headers = drive_headers(config)
    params = {
        "q": f"'{config['DRIVE_FOLDER_ID']}' in parents and trashed = false",
        "fields": "nextPageToken,files(id,name,mimeType)", "orderBy": "createdTime desc",
        "pageSize": 100,
    }
    items = {"foto": [], "video": []}
    while True:
        response = requests.get(DRIVE + "/files", params=params, headers=headers, timeout=10)
        response.raise_for_status()
        result = response.json()
        for file in result.get("files", []):
            for kind, types in MIME.items():
                if file["mimeType"] in types.values():
                    items[kind].append({
                        "src": url_for("album.media_file", file_id=file["id"]),
                        "nome": os.path.splitext(file["name"])[0],
                    })
        if not result.get("nextPageToken"):
            return jsonify(items)
        params["pageToken"] = result["nextPageToken"]


@album.post("/upload")
def upload():
    config = settings()
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(error="Envio inválido."), 400
    name, kind, size = data.get("name"), data.get("kind"), data.get("size")
    if not isinstance(name, str) or not isinstance(kind, str) or type(size) is not int:
        return jsonify(error="Arquivo inválido."), 400
    name = os.path.basename(name.replace("\\", "/")).strip()
    mime = MIME.get(kind, {}).get(os.path.splitext(name)[1].lower())
    if not mime or len(name) > 255 or not 0 < size <= 256 * 1024 * 1024:
        return jsonify(error="Escolha um formato aceito e um arquivo de até 256 MB."), 400
    response = requests.post(
        "https://www.googleapis.com/upload/drive/v3/files",
        params={"uploadType": "resumable"},
        headers={**drive_headers(config), "Origin": site_origin(config),
                 "X-Upload-Content-Type": mime, "X-Upload-Content-Length": str(size)},
        json={"name": name, "mimeType": mime, "parents": [config["DRIVE_FOLDER_ID"]]},
        timeout=10,
    )
    response.raise_for_status()
    return jsonify(url=response.headers["Location"], mime=mime)


@album.get("/media/<file_id>")
def media_file(file_id):
    if not ID.fullmatch(file_id):
        return "", 404
    config = settings()
    headers = drive_headers(config)
    endpoint = DRIVE + "/files/" + file_id
    metadata = requests.get(endpoint, headers=headers, params={"fields": "mimeType,parents,trashed"}, timeout=10)
    if metadata.status_code == 404:
        return "", 404
    metadata.raise_for_status()
    file = metadata.json()
    mime = file.get("mimeType")
    if file.get("trashed") or config["DRIVE_FOLDER_ID"] not in file.get("parents", ()):
        return "", 404
    if not any(mime in types.values() for types in MIME.values()):
        return "", 404
    byte_range = request.headers.get("Range")
    if byte_range:
        if not re.fullmatch(r"bytes=(?:\d+-\d*|-\d+)", byte_range):
            return "", 416
        headers["Range"] = byte_range
    upstream = requests.get(endpoint, params={"alt": "media"}, headers=headers, stream=True, timeout=15)
    if upstream.status_code not in (200, 206, 416):
        upstream.close()
        return "", 502
    response = Response(upstream.iter_content(65536), status=upstream.status_code, mimetype=mime)
    for name in ("Content-Range", "Content-Length", "Accept-Ranges"):
        if name in upstream.headers:
            response.headers[name] = upstream.headers[name]
    response.call_on_close(upstream.close)
    return response
