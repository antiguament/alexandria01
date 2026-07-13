import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import type { Adapter } from "next-auth/adapters";

declare module "next-auth" {
  interface User {
    role?: string;
    password?: string | null;
  }
  interface Session {
    user: {
      id: string;
      role?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

let _adapter: Adapter | undefined;
async function getAdapter(): Promise<Adapter> {
  if (!_adapter) {
    const { JsonAdapter } = await import("./json-adapter");
    _adapter = JsonAdapter();
  }
  return _adapter;
}

async function getDb() {
  const { db } = await import("./db");
  return db;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: {
    createUser: async (data) => { const a = await getAdapter(); return a.createUser!(data); },
    getUser: async (id) => { const a = await getAdapter(); return a.getUser!(id); },
    getUserByEmail: async (email) => { const a = await getAdapter(); return a.getUserByEmail!(email); },
    getUserByAccount: async (account) => { const a = await getAdapter(); return a.getUserByAccount!(account); },
    updateUser: async (data) => { const a = await getAdapter(); return a.updateUser!(data); },
    linkAccount: async (data) => { const a = await getAdapter(); return a.linkAccount!(data) as any; },
  } as Adapter,
  session: { strategy: "jwt" },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const db = await getDb();
        const user = await db.users.findFirst({ email: credentials.email as string } as any);
        if (!user?.password) return null;
        const bcrypt = await import("bcryptjs");
        const valid = await bcrypt.compare(credentials.password as string, user.password);
        if (!valid) return null;
        return { id: user.id, email: user.email, name: user.name, image: user.image, role: user.role };
      },
    }),
  ],
  pages: { signIn: "/auth/signin" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.sub = user.id; token.role = user.role || "user"; }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        if (token.role) { session.user.role = token.role as string; }
        else {
          const db = await getDb();
          const dbUser = await db.users.findById(token.sub);
          session.user.role = dbUser?.role ?? "user";
        }
      }
      return session;
    },
  },
});
