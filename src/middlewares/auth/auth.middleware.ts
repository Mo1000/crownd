import {createMiddleware} from "@tanstack/react-start";
import {ensureSession, getSession} from "#/lib/servers/auth/auth";

export const userRequiredMiddleware = createMiddleware({
  type: "function",
}).server(async ({next}) => {
  const session = await ensureSession();

  const user = session?.user;

  return next({context: {user}});
});

export const addSessionToContextFromServer = createMiddleware({
  type: "function",
}).server(async ({next}) => {
  const session = await getSession();

  return next({context: {session}});
});

export const retrieveSessionFromClient = createMiddleware({
  type: "function",
})
  .middleware([addSessionToContextFromServer])
  .client(async ({next}) => {
    const result = await next();

    return result;
  });
