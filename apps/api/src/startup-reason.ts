// Why the API could not start, for the host's log: the error's name, code and message, with any
// address's user and password masked so a database URL never lands in the log.
export function startupReason(error: unknown) {
  const mask = (text: string) => text.replace(/\/\/[^/@\s]+@/g, '//****@').slice(0, 600);
  if (!(error instanceof Error)) return mask(String(error));
  const code = (error as { code?: unknown }).code;
  return mask(`${error.name}${typeof code === 'string' ? ` ${code}` : ''}: ${error.message}`);
}
