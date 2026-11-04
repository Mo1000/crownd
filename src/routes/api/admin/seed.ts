import { OrganizerStatusEnum, UserRoleEnum } from "#/enums/user.enum";
import { auth } from "#/lib/auth";
import { db, users } from "#/lib/db";
import { env } from "#/lib/env";
import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { z } from "zod";

const seedAdminSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  seedSecret: z.string().optional(),
  secret: z.string().optional(),
});

export const Route = createFileRoute("/api/admin/seed")({
  server: {
    handlers: {
      GET: () => {
        return Response.json({
          message: "Admin seed endpoint",
          description: "Use POST to bootstrap or seed the initial admin account.",
          usage: {
            method: "POST",
            url: "/api/admin/seed",
            headers: {
              "Content-Type": "application/json",
              "x-admin-seed-secret": "<ADMIN_SEED_SECRET>",
            },
            body: {
              name: "Super Admin",
              email: "admin@example.com",
              password: "securePassword123",
              seedSecret: "(optional if passed in x-admin-seed-secret header)",
            },
          },
        });
      },
      POST: async ({ request }) => {
        try {
          const expectedSecret = env.adminSeedSecret;
          if (!expectedSecret) {
            return Response.json(
              {
                error:
                  "ADMIN_SEED_SECRET is not configured in server environment variables.",
              },
              { status: 500 },
            );
          }

          let body: any = {};
          try {
            body = await request.json();
          } catch {
            return Response.json(
              { error: "Invalid JSON request body." },
              { status: 400 },
            );
          }

          const parsed = seedAdminSchema.safeParse(body);
          if (!parsed.success) {
            return Response.json(
              {
                error: "Validation failed",
                details: parsed.error.flatten().fieldErrors,
              },
              { status: 400 },
            );
          }

          const { name, email, password, seedSecret, secret } = parsed.data;

          const providedSecret =
            request.headers.get("x-admin-seed-secret") ||
            request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
            seedSecret ||
            secret;

          if (!providedSecret || providedSecret !== expectedSecret) {
            return Response.json(
              {
                error:
                  "Unauthorized: Invalid or missing admin seed secret (pass via header 'x-admin-seed-secret' or body 'seedSecret').",
              },
              { status: 401 },
            );
          }

          const normalizedEmail = email.toLowerCase().trim();

          // Check if user already exists
          const existingUser = await db.query.users.findFirst({
            where: eq(users.email, normalizedEmail),
          });

          if (existingUser) {
            if (existingUser.role === UserRoleEnum.ADMIN) {
              return Response.json(
                {
                  error:
                    "An admin account with this email address already exists.",
                  user: {
                    id: existingUser.id,
                    email: existingUser.email,
                    role: existingUser.role,
                    status: existingUser.status,
                  },
                },
                { status: 409 },
              );
            }

            // Promote existing user to admin
            await db
              .update(users)
              .set({
                role: UserRoleEnum.ADMIN,
                status: OrganizerStatusEnum.ACTIVE,
                emailVerified: true,
              })
              .where(eq(users.id, existingUser.id));

            return Response.json(
              {
                success: true,
                message: "Existing user promoted to admin successfully.",
                user: {
                  id: existingUser.id,
                  name: existingUser.name,
                  email: existingUser.email,
                  role: UserRoleEnum.ADMIN,
                  status: OrganizerStatusEnum.ACTIVE,
                },
              },
              { status: 200 },
            );
          }

          // Create admin user via Better Auth
          await auth.api.signUpEmail({
            body: {
              name,
              email: normalizedEmail,
              password,
            },
            headers: request.headers,
          });

          // Ensure role is ADMIN, status is ACTIVE, and emailVerified is true
          await db
            .update(users)
            .set({
              role: UserRoleEnum.ADMIN,
              status: OrganizerStatusEnum.ACTIVE,
              emailVerified: true,
            })
            .where(eq(users.email, normalizedEmail));

          const newAdmin = await db.query.users.findFirst({
            where: eq(users.email, normalizedEmail),
          });

          return Response.json(
            {
              success: true,
              message: "Admin account created successfully.",
              user: {
                id: newAdmin?.id,
                name: newAdmin?.name,
                email: newAdmin?.email,
                role: newAdmin?.role,
                status: newAdmin?.status,
              },
            },
            { status: 201 },
          );
        } catch (err: any) {
          console.error("Error creating admin account:", err);
          return Response.json(
            {
              error: err?.message || "Failed to create admin account",
            },
            { status: 500 },
          );
        }
      },
    },
  },
});

