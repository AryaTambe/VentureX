const REQUIRED_ENVIRONMENT_VARIABLES = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SECRET_KEY',
]

export function GET() {
  const missing = REQUIRED_ENVIRONMENT_VARIABLES.filter((name) => !process.env[name])

  if (missing.length > 0) {
    return Response.json(
      {
        status: 'needs_configuration',
        missing,
      },
      { status: 503 },
    )
  }

  return Response.json({ status: 'configured' })
}
