export function validateAutomationAuth(request: Request): boolean {
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '');
  return !!token && token === process.env.AUTOMATION_API_KEY;
}
