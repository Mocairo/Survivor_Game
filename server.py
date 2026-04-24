import argparse
import errno
import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path


DEFAULT_HOST = "0.0.0.0"
DEFAULT_PORT = 9000
PORT_SEARCH_LIMIT = 20
WEB_DIR = Path(__file__).parent / "web"


class WebHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Serve the survivor game web build.")
    parser.add_argument(
        "--host",
        default=os.environ.get("HOST", DEFAULT_HOST),
        help=f"Host to bind. Default: {DEFAULT_HOST}",
    )
    parser.add_argument(
        "port",
        nargs="?",
        type=int,
        default=int(os.environ.get("PORT", DEFAULT_PORT)),
        help=f"Port to bind. Default: {DEFAULT_PORT}",
    )
    return parser.parse_args()


def create_server(host: str, port: int) -> tuple[ReusableThreadingHTTPServer, int]:
    last_error = None

    for current_port in range(port, port + PORT_SEARCH_LIMIT):
        try:
            server = ReusableThreadingHTTPServer((host, current_port), WebHandler)
            return server, current_port
        except OSError as exc:
            last_error = exc
            if exc.errno != errno.EADDRINUSE:
                raise

    assert last_error is not None
    raise last_error


def main() -> None:
    args = parse_args()
    server, actual_port = create_server(args.host, args.port)

    if actual_port != args.port:
        print(f"Port {args.port} is busy, switched to {actual_port}.")

    print(f"Serving survivor game at http://{args.host}:{actual_port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
