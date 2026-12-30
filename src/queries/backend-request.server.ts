/** Keep upstream error details in server logs, including when a server function serializes the error. */
export async function backendRequest<T>(operation: string, request: () => Promise<T>): Promise<T> {
  try {
    return await request()
  } catch (error) {
    console.error(`Backend request failed: ${operation}`, error)
    throw new Error("The backend request failed")
  }
}
