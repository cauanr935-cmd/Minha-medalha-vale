/** Links de "Achou um erro?": issue do GitHub já preenchida, sem dado do aluno. */
export function linkDeIssue(repoUrl: string, modelo: string, campos: Record<string, string>): string | null {
  if (!repoUrl) return null;
  const q = new URLSearchParams({ template: `${modelo}.yml`, ...campos });
  return `${repoUrl.replace(/\/$/, '')}/issues/new?${q}`;
}
