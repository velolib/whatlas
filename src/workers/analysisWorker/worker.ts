// worker.js
import { analyze } from "./analyze";
import { parse } from "./parse";
import { unzipSync, strFromU8 } from "fflate";

self.onmessage = (event) => {
  const { type, content, isZip } = event.data;
  // console.log("Worker received message:", event.data);

  if (type === "analyze") {
    let text;

    if (isZip) {
      // content is expected to be ArrayBuffer of the zip
      const u8 = new Uint8Array(content);
      const files = unzipSync(u8);

      // pick the first .txt file
      const txtName = Object.keys(files).find((name) => name.endsWith(".txt"));

      if (!txtName) {
        self.postMessage({ error: "No .txt file found in zip" });
        return;
      }

      text = strFromU8(files[txtName]); // decode Uint8Array -> string
    } else {
      // content is already plain text
      text = content;
    }

    // continue with your pipeline
    const rawChat = text.split("\n");
    const parsedChat = parse(rawChat);
    const result = analyze(parsedChat);

    self.postMessage(result);
  }
};

self.onerror = (error) => {
  console.error("Worker error:", error);
};
