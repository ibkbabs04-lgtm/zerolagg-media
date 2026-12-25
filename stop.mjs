import net from "node:net";
import { createHash } from "node:crypto";
for (const dev of [true, false]) {
  const key = createHash("sha256")
    .update(process.cwd() + dev)
    .digest("hex");
  const pipe =
    process.platform === "win32"
      ? "\\\\.\\pipe\\zerolagg-" + key
      : process.cwd() + "/.zl-" + key + ".sock";
  const client = net.createConnection(pipe, () => client.write("stop " + key));
  client.on("data", (data) => console.log(data.toString()));
  client.on("error", () =>
    console.log((dev ? "Development" : "Preview") + " server not running."),
  );
  client.setTimeout(3000, () => client.destroy());
}
