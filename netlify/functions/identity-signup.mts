export default async (_req: Request) => {
  return Response.json({
    app_metadata: { roles: ['user'] },
    user_metadata: {
      signed_up_at: new Date().toISOString(),
    },
  })
}
