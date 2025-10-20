import { webcrypto } from "crypto";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function getKeyMaterial(secret: string) {
  return webcrypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
}

async function deriveKey(secret: string, salt: Uint8Array) {
  const keyMaterial = await getKeyMaterial(secret);
  return webcrypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt,
      iterations: 100_000,
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptString(plaintext: string) {
  const secret = process.env.LINEAR_ENCRYPTION_SECRET!;
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(secret, salt);
  const ciphertext = new Uint8Array(
    await webcrypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      textEncoder.encode(plaintext)
    )
  );
  return Buffer.from(
    JSON.stringify({
      v: 1,
      iv: Buffer.from(iv).toString("base64"),
      salt: Buffer.from(salt).toString("base64"),
      data: Buffer.from(ciphertext).toString("base64"),
    })
  ).toString("base64");
}

export async function decryptString(encoded: string) {
  const secret = process.env.LINEAR_ENCRYPTION_SECRET!;
  const parsed = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
  const iv = Uint8Array.from(Buffer.from(parsed.iv, "base64"));
  const salt = Uint8Array.from(Buffer.from(parsed.salt, "base64"));
  const data = Uint8Array.from(Buffer.from(parsed.data, "base64"));
  const key = await deriveKey(secret, salt);
  const plaintext = await webcrypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    data
  );
  return textDecoder.decode(plaintext);
}
