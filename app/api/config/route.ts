import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    workerUrl: process.env.WORKER_URL ?? null,
    publicWorkerUrl: process.env.NEXT_PUBLIC_WORKER_URL ?? null,
  })
}

