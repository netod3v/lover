import json
import os
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from flask import Flask, jsonify, request, send_from_directory, url_for
from werkzeug.exceptions import RequestEntityTooLarge
from drive_album import register as register_drive_album


ROOT = Path(__file__).resolve().parent
DATA = Path(os.environ.get("CANTINHO_DATA_DIR", ROOT / ".cantinho-data")).resolve()
MAX_UPLOAD = 256 * 1024 * 1024
KINDS = {"foto": "image", "video": "video"}
SITE_FILES = {
    "index.html", "style.css", "app.js", "radio.js", "appearance.js", "memorias.js",
    "manifest.webmanifest", "sw.js", "favicon.svg",
}

app = Flask(__name__, static_folder=None)
app.config.update(MAX_CONTENT_LENGTH=MAX_UPLOAD)
DRIVE_ENABLED = register_drive_album(app)


@app.get("/api/media-mode")
def media_mode():
    if DRIVE_ENABLED:
        return jsonify(mode="drive")
    if os.environ.get("VERCEL") or os.environ.get("CANTINHO_DRIVE_FOLDER_ID"):
        return jsonify(mode="pending")
    return jsonify(mode="local")


@app.get("/")
def home():
    return send_from_directory(ROOT, "index.html")


@app.get("/<path:filename>")
def site_file(filename):
    if filename in SITE_FILES:
        return send_from_directory(ROOT, filename)
    if filename.startswith("media/"):
        return send_from_directory(ROOT / "media", filename.removeprefix("media/"))
    return "", 404


def media_type(header):
    if header.startswith(b"\xff\xd8\xff"):
        return "jpg", "image/jpeg"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png", "image/png"
    if header.startswith((b"GIF87a", b"GIF89a")):
        return "gif", "image/gif"
    if header.startswith(b"RIFF") and header[8:12] == b"WEBP":
        return "webp", "image/webp"
    if header.startswith(b"\x1a\x45\xdf\xa3") and b"webm" in header:
        return "webm", "video/webm"
    if header[4:8] == b"ftyp":
        brands = {header[8:12], *(header[offset:offset + 4] for offset in range(16, 64, 4))}
        if brands & {b"avif", b"avis"}:
            return "avif", "image/avif"
        if brands & {b"isom", b"iso2", b"mp41", b"mp42", b"avc1", b"M4V ", b"hvc1", b"hev1", b"dash"}:
            return "mp4", "video/mp4"
        if b"qt  " in brands:
            return "mov", "video/quicktime"
    return None


def item_payload(kind, batch, entry):
    return {
        "src": url_for("uploaded_file", kind=kind, batch=batch, filename=entry["file"]),
        "nome": entry["name"],
    }


@app.get("/api/media")
def list_media():
    result = {}
    for kind in KINDS:
        folder = DATA / kind
        batches = sorted(folder.glob("*/index.json"), key=lambda path: path.stat().st_mtime_ns, reverse=True)
        result[kind] = [
            item_payload(kind, batch.parent.name, entry)
            for batch in batches
            for entry in json.loads(batch.read_text(encoding="utf-8"))
        ]
    return jsonify(result)


@app.post("/api/media")
def upload_media():
    if DRIVE_ENABLED or os.environ.get("VERCEL") or os.environ.get("CANTINHO_DRIVE_FOLDER_ID"):
        return jsonify(error="O envio online usa o álbum do Google Drive."), 503
    origin = request.headers.get("Origin")
    if request.headers.get("Sec-Fetch-Site") == "cross-site" or (origin and origin != request.host_url.rstrip("/") and request.headers.get("Sec-Fetch-Site") != "same-origin"):
        return jsonify(error="Envie os arquivos pela página do cantinho."), 403
    kind = request.form.get("kind")
    files = request.files.getlist("files")
    if kind not in KINDS or not 1 <= len(files) <= 30:
        return jsonify(error="Selecione de 1 a 30 arquivos por envio."), 400

    entries = []
    for index, file in enumerate(files):
        detected = media_type(file.stream.read(256))
        file.stream.seek(0)
        if not detected or not detected[1].startswith(KINDS[kind] + "/"):
            return jsonify(error="Use fotos JPG, PNG, WebP, GIF ou AVIF e vídeos MP4, WebM ou MOV."), 415
        name = Path((file.filename or "").replace("\\", "/")).stem.strip()[:160]
        entries.append({"file": f"{index}.{detected[0]}", "name": name or f"Arquivo {index + 1}"})

    folder = DATA / kind
    folder.mkdir(parents=True, exist_ok=True)
    batch = uuid4()
    with TemporaryDirectory(dir=DATA) as temporary:
        stage = Path(temporary) / "batch"
        stage.mkdir()
        for file, entry in zip(files, entries):
            file.save(stage / entry["file"])
        (stage / "index.json").write_text(json.dumps(entries, ensure_ascii=False), encoding="utf-8")
        stage.rename(folder / str(batch))
    return jsonify(items=[item_payload(kind, batch, entry) for entry in entries]), 201


@app.get("/api/media/<kind>/<uuid:batch>/<filename>")
def uploaded_file(kind, batch, filename):
    if kind not in KINDS or not re.fullmatch(r"[0-9]+\.(jpg|png|gif|webp|avif|mp4|webm|mov)", filename):
        return "", 404
    return send_from_directory(DATA / kind / str(batch), filename, conditional=True)


@app.errorhandler(RequestEntityTooLarge)
def upload_too_large(error):
    return jsonify(error="O envio passou do limite de 256 MB. Envie em partes ou use um vídeo menor."), 413


@app.after_request
def response_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


if __name__ == "__main__":
    app.run(host=os.environ.get("CANTINHO_HOST", "127.0.0.1"), port=int(os.environ.get("PORT", "8000")))
