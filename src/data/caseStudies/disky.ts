const repository = "https://github.com/stafawashere/Disky";
const fileUrl = (path: string) => `${repository}/blob/main/${path}`;

export type Direction = "client-to-gateway" | "gateway-to-client" | "local" | "http";

export interface LifecycleStep {
   id: string;
   opcode: number | null;
   name: string;
   direction: Direction;
   payload: string;
   clientAction: string;
   detail: string;
   source: { file: string; lines: string; href: string };
}

export interface OpcodeRow {
   opcode: number;
   name: string;
   direction: Direction;
   inDisky: string;
}

export const diskyCaseStudy = {
   kicker: "Case study · Network protocols",
   title: "How Disky talks to Discord's Gateway.",
   lede: "Disky is a small Python client I wrote to study the protocol: what the official Discord client sends over the Gateway, without discord.py or any other wrapper. It opens the WebSocket itself, keeps it alive and turns every message into an event you can check.",
   why: "I built it because I wanted to see exactly what goes over the wire when the official client connects, instead of trusting a library to hide it.",
   gateway: "wss://gateway.discord.gg/?v=9&encoding=json",
   terms: "Disky logs in as a user account, not a bot account. Automating a user account is against Discord's terms of service and can get the account banned. I wrote it to learn the protocol, not to run it on a real account.",
   repository,
};

export const lifecycle: LifecycleStep[] = [
   {
      id: "open",
      opcode: null,
      name: "Open the socket",
      direction: "local",
      payload: "wss://gateway.discord.gg/?v=9&encoding=json, messages up to 16\u00a0MiB",
      clientAction: "Connects with the websockets library and starts reading messages in a loop.",
      detail: "Each connection runs inside one asyncio event loop that start() keeps restarting.",
      source: { file: "client.py", lines: "64-73", href: fileUrl("client.py#L64-L73") },
   },
   {
      id: "prepare",
      opcode: null,
      name: "Send the official client's headers",
      direction: "http",
      payload: "Fingerprint, client build number, release hash, X-Super-Properties header",
      clientAction:
         "On the first connection, fetches the values the web client sends and keeps them for later connections.",
      detail: "The REST session reuses the same headers, so HTTP calls and the Gateway agree.",
      source: { file: "client.py", lines: "126-155", href: fileUrl("client.py#L126-L155") },
   },
   {
      id: "identify",
      opcode: 2,
      name: "IDENTIFY",
      direction: "client-to-gateway",
      payload:
         "Token, capabilities (16381 by default), browser properties, presence, compress: false",
      clientAction: "Sends IDENTIFY straight after the socket opens.",
      detail:
         "Disky does not wait for HELLO before identifying. Discord's documented order is HELLO first, then IDENTIFY.",
      source: { file: "client.py", lines: "157-192", href: fileUrl("client.py#L157-L192") },
   },
   {
      id: "hello",
      opcode: 10,
      name: "HELLO",
      direction: "gateway-to-client",
      payload: "heartbeat_interval in milliseconds",
      clientAction: "Stores the interval and starts the heartbeat task.",
      detail: "The code names this opcode Heartbeat_DATA.",
      source: { file: "client.py", lines: "97-100", href: fileUrl("client.py#L97-L100") },
   },
   {
      id: "heartbeat",
      opcode: 1,
      name: "HEARTBEAT",
      direction: "client-to-gateway",
      payload: '{"op": 1, "d": null}',
      clientAction: "Sleeps for the interval, sends a heartbeat, repeats.",
      detail:
         "It always sends null. The last sequence number is parsed from every message but not sent back.",
      source: { file: "client.py", lines: "196-202", href: fileUrl("client.py#L196-L202") },
   },
   {
      id: "heartbeat-ack",
      opcode: 11,
      name: "HEARTBEAT ACK",
      direction: "gateway-to-client",
      payload: "No data",
      clientAction: "Logs the acknowledgement and moves on.",
      detail:
         "A missing ACK is not tracked, so a silent connection is only noticed when it closes.",
      source: { file: "client.py", lines: "102-104", href: fileUrl("client.py#L102-L104") },
   },
   {
      id: "ready",
      opcode: 0,
      name: "DISPATCH · READY",
      direction: "gateway-to-client",
      payload: "The session's user object and initial state",
      clientAction:
         "Builds a User object, marks the client ready and passes READY to your callback once.",
      detail: "Prints how long the connection took to establish.",
      source: { file: "client.py", lines: "88-95", href: fileUrl("client.py#L88-L95") },
   },
   {
      id: "dispatch",
      opcode: 0,
      name: "DISPATCH · events",
      direction: "gateway-to-client",
      payload: "t: event name, d: event data, s: sequence number",
      clientAction: "Wraps each message in an Event and awaits your callback with it.",
      detail: "With log_socket_to_file on, every payload is also written to ./log as JSON.",
      source: { file: "client.py", lines: "106-119", href: fileUrl("client.py#L106-L119") },
   },
   {
      id: "reconnect",
      opcode: 7,
      name: "RECONNECT or INVALID SESSION (9)",
      direction: "gateway-to-client",
      payload: "Opcode 7, or opcode 9",
      clientAction: "Closes the socket. start() then opens a new one and sends IDENTIFY again.",
      detail:
         "It starts a fresh session rather than resuming, so RESUME (opcode 6) is never sent and missed events are not replayed. A dropped connection takes the same path.",
      source: { file: "client.py", lines: "76-86, 204-217", href: fileUrl("client.py#L76-L86") },
   },
];

export const opcodes: OpcodeRow[] = [
   {
      opcode: 0,
      name: "Dispatch",
      direction: "gateway-to-client",
      inDisky: "Read by event name, not by opcode",
   },
   {
      opcode: 1,
      name: "Heartbeat",
      direction: "client-to-gateway",
      inDisky: "OP.Heartbeat, sent on the interval",
   },
   {
      opcode: 2,
      name: "Identify",
      direction: "client-to-gateway",
      inDisky: "OP.Identify, sent once per connection",
   },
   { opcode: 6, name: "Resume", direction: "client-to-gateway", inDisky: "Not implemented" },
   {
      opcode: 7,
      name: "Reconnect",
      direction: "gateway-to-client",
      inDisky: "OP.Reconnect, closes and reconnects",
   },
   {
      opcode: 9,
      name: "Invalid Session",
      direction: "gateway-to-client",
      inDisky: "OP.Invalid_Session, closes and reconnects",
   },
   {
      opcode: 10,
      name: "Hello",
      direction: "gateway-to-client",
      inDisky: "OP.Heartbeat_DATA, starts the heartbeat",
   },
   {
      opcode: 11,
      name: "Heartbeat ACK",
      direction: "gateway-to-client",
      inDisky: "OP.Heartbeat_ACK, logged",
   },
];

export const eventHandling = {
   summary:
      "Every Gateway message becomes an Event with four fields: opcode, type (the event name), data and sequence. Instead of a class per event, Event has one boolean property per event name, so a handler reads like the protocol: if event.MESSAGE_CREATE.",
   eventTypeCount: 57,
   opcodePropertyCount: 5,
   countNote:
      "objects.py defines 62 properties: 57 for dispatch event names, from READY to MESSAGE_POLL_VOTE_REMOVE, and 5 for opcodes (HEARTBEAT, HEARTBEAT_DATA, HEARTBEAT_ACK, RECONNECT, INVALID_SESSION). The 57 claim matches the code.",
   matching:
      "Each event property checks whether its name appears inside the event type string. That keeps the code short, but a longer name also matches a shorter one inside it: MESSAGE_DELETE is true for MESSAGE_DELETE_BULK, and MESSAGE_REACTION_REMOVE is true for MESSAGE_REACTION_REMOVE_ALL.",
   callback:
      "Your code registers one async function with event_listener.set_callback. The session awaits it for every dispatch, and for READY only the first time.",
   source: { file: "objects.py", href: fileUrl("objects.py") },
};

export const apiExample = {
   language: "python",
   code: [
      "from diskyv2 import Client",
      "",
      'client = Client(token="YOUR_TOKEN", log_to_console=True)',
      "",
      "async def on_event(event):",
      "   if event.MESSAGE_CREATE:",
      '      print(event.data["content"])',
      "",
      "client.event_listener.set_callback(on_event)",
      "client.start()",
   ].join("\n"),
   caption: "Print every new message. Copied from the repository README, section Using it.",
   source: { file: "README.md", href: `${repository}#using-it` },
   install:
      "The code imports itself as diskyv2, so the README clones it into a folder with that name.",
};

export const restCalls = [
   { method: "POST", path: "/channels/{id}/messages", purpose: "Send a message" },
   { method: "PATCH", path: "/channels/{id}/messages/{id}", purpose: "Edit a message" },
   { method: "DELETE", path: "/channels/{id}/messages/{id}", purpose: "Delete a message" },
   { method: "PUT", path: "/channels/{id}/pins/{id}", purpose: "Pin a message" },
   { method: "DELETE", path: "/channels/{id}/pins/{id}", purpose: "Unpin a message" },
   { method: "PUT", path: "/channels/{id}/messages/{id}/reactions/{emoji}/@me", purpose: "React" },
   {
      method: "DELETE",
      path: "/channels/{id}/messages/{id}/reactions/{emoji}/@me",
      purpose: "Remove a reaction",
   },
   { method: "POST", path: "/channels/{id}/greet", purpose: "Send a greeting sticker" },
];
