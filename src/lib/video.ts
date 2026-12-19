// Deterministic video room per 1:1 conversation.
// Both participants compute the same room name from their user ids,
// so no DB storage is needed and rooms are unguessable (cuid2 ids).

const PREFIX = "delalaaxum";
const ROOM_RE = /^delalaaxum-([a-zA-Z0-9]+)-([a-zA-Z0-9]+)$/;

export function videoRoomFor(a: string, b: string): string {
  return `${PREFIX}-${[a, b].sort().join("-")}`;
}

export function videoRoomParticipants(room: string): [string, string] | null {
  const m = ROOM_RE.exec(room);
  return m ? [m[1], m[2]] : null;
}
