import type { Adapter, AdapterUser, AdapterAccount } from "next-auth/adapters";
import { db } from "./db";

function toAdapterUser(u: any): AdapterUser {
  return {
    id: u.id,
    name: u.name ?? null,
    email: u.email ?? null,
    emailVerified: u.emailVerified ? new Date(u.emailVerified) : null,
    image: u.image ?? null,
  };
}

export function JsonAdapter(): Adapter {
  return {
    async createUser(data) {
      const created = await db.users.create({
        ...data,
        role: data.role || "user",
        emailVerified: data.emailVerified?.toISOString() ?? null,
      } as any);
      return toAdapterUser(created);
    },

    async getUser(id) {
      const user = await db.users.findById(id);
      return user ? toAdapterUser(user) : null;
    },

    async getUserByEmail(email) {
      const user = await db.users.findFirst({ email } as any);
      return user ? toAdapterUser(user) : null;
    },

    async getUserByAccount({ providerAccountId, provider }) {
      const account = await db.accounts.findFirst({ providerAccountId, provider } as any);
      if (!account) return null;
      const user = await db.users.findById(account.userId);
      return user ? toAdapterUser(user) : null;
    },

    async updateUser(data) {
      const updated = await db.users.update(data.id!, data as any);
      return toAdapterUser(updated);
    },

    async linkAccount(data) {
      await db.accounts.create(data as any);
      return data as AdapterAccount;
    },
  };
}
