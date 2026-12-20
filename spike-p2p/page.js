import { joinRoom } from "trystero";
const [role, code] = location.hash.slice(1).split(":");
const room = joinRoom({ appId: "dartsmate-spike", password: `pw-${code}`, maxUsers: 2 }, code);
const t0 = Date.now();
const action = room.makeAction("hello");
room.onUserJoin(() => {
  console.log(`[${role}] peer joined after ${Date.now() - t0} ms`);
  void action.send({ from: role, text: "ping" });
});
action.onMessage((d) => console.log(`[${role}] RECEIVED ${JSON.stringify(d)} after ${Date.now() - t0} ms`));
room.onError((e) => console.log(`[${role}] error`, e && e.message));
