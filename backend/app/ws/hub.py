import json
from pathlib import Path
from fastapi import WebSocket

FIXTURE_PATH = Path(__file__).resolve().parent.parent / "fixtures" / "demo_replay.json"


def load_replay_frames() -> list[dict]:
    with FIXTURE_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


class LiveWebSocketHub:
    def __init__(self) -> None:
        self.dashboard_clients: set[WebSocket] = set()
        self.device_clients: dict[str, WebSocket] = {}
        self.pending_commands: dict[str, list[dict]] = {}

    async def connect_dashboard(self, ws: WebSocket) -> None:
        await ws.accept()
        self.dashboard_clients.add(ws)

    def disconnect_dashboard(self, ws: WebSocket) -> None:
        self.dashboard_clients.discard(ws)

    async def broadcast_dashboard(self, payload: dict) -> None:
        dead: list[WebSocket] = []
        for ws in list(self.dashboard_clients):
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.dashboard_clients.discard(ws)

    async def connect_device(self, device_id: str, ws: WebSocket) -> None:
        await ws.accept()
        self.device_clients[device_id] = ws

    def disconnect_device(self, device_id: str) -> None:
        self.device_clients.pop(device_id, None)

    async def send_device_command(self, device_id: str, command: dict) -> bool:
        ws = self.device_clients.get(device_id)
        if ws is not None:
            try:
                await ws.send_json(command)
                return True
            except Exception:
                self.disconnect_device(device_id)
        self.pending_commands.setdefault(device_id, []).append(command)
        return False

    def pop_pending_commands(self, device_id: str) -> list[dict]:
        return self.pending_commands.pop(device_id, [])


ws_hub = LiveWebSocketHub()
