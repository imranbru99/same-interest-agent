export async function readNotes(
  searchParams: Promise<{ notice?: string; error?: string; q?: string; status?: string; word?: string }>,
) {
  const query = await searchParams;
  return {
    notice: query.notice || "",
    error: query.error || "",
    q: query.q || "",
    status: query.status || "",
    word: query.word || "",
  };
}
