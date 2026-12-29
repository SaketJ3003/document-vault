export type Health = { status: string; message: string };

export async function getHealth(): Promise<Health> {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error(`Server answered with ${response.status}`);
  }
  return response.json();
}
