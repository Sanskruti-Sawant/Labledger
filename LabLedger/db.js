import { MongoMemoryServer } from "mongodb-memory-server-core";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
export async function local(test = false) {
  const dbPath = resolve("data");
  if (!test) mkdirSync(dbPath, { recursive: true });
  return MongoMemoryServer.create({
    binary: {
      version: "7.0.24",
      systemBinary: existsSync("work/mongod")
        ? resolve("work/mongod")
        : undefined,
    },
    instance: { storageEngine: "wiredTiger", ...(test ? {} : { dbPath }) },
  });
}
