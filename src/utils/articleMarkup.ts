export type ArticleInlineRun =
  | { type: 'text'; text: string }
  | { type: 'strong'; text: string }
  | { type: 'link'; label: string; href: string };

export type ArticleBlock =
  | { type: 'h2'; runs: ArticleInlineRun[] }
  | { type: 'h3'; runs: ArticleInlineRun[] }
  | { type: 'p'; runs: ArticleInlineRun[] }
  | { type: 'ul'; items: ArticleInlineRun[][] }
  | { type: 'ol'; items: ArticleInlineRun[][] };

export function parseInlineLinks(text: string): ArticleInlineRun[] {
  const runs: ArticleInlineRun[] = [];
  const regex = /(\*\*[^*]+\*\*|\[[^\]]+\]\(\/[a-zA-Z0-9\-/_]*\))/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      runs.push({ type: 'text', text: text.slice(lastIdx, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      runs.push({ type: 'strong', text: token.slice(2, -2) });
    } else {
      const linkMatch = /^\[([^\]]+)\]\((\/[a-zA-Z0-9\-/_]*)\)$/.exec(token);
      if (linkMatch) {
        runs.push({ type: 'link', label: linkMatch[1], href: linkMatch[2] });
      } else {
        runs.push({ type: 'text', text: token });
      }
    }
    lastIdx = match.index + token.length;
  }
  if (lastIdx < text.length) {
    runs.push({ type: 'text', text: text.slice(lastIdx) });
  }
  return runs.length > 0 ? runs : [{ type: 'text', text }];
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  const chunks = (content || '')
    .split(/\n{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);

  for (const chunk of chunks) {
    const lines = chunk.split(/\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 1 && lines[0].startsWith('### ')) {
      blocks.push({ type: 'h3', runs: parseInlineLinks(lines[0].slice(4).trim()) });
      continue;
    }
    if (lines.length === 1 && lines[0].startsWith('## ')) {
      blocks.push({ type: 'h2', runs: parseInlineLinks(lines[0].slice(3).trim()) });
      continue;
    }
    if (lines.length > 1 && (lines[0].startsWith('## ') || lines[0].startsWith('### '))) {
      const first = lines[0];
      if (first.startsWith('### ')) {
        blocks.push({ type: 'h3', runs: parseInlineLinks(first.slice(4).trim()) });
      } else {
        blocks.push({ type: 'h2', runs: parseInlineLinks(first.slice(3).trim()) });
      }
      const rest = lines.slice(1);
      if (rest.every((l) => l.startsWith('- '))) {
        blocks.push({ type: 'ul', items: rest.map((l) => parseInlineLinks(l.slice(2).trim())) });
      } else if (rest.every((l) => /^\d+\.\s+/.test(l))) {
        blocks.push({ type: 'ol', items: rest.map((l) => parseInlineLinks(l.replace(/^\d+\.\s+/, '').trim())) });
      } else {
        blocks.push({ type: 'p', runs: parseInlineLinks(rest.join(' ')) });
      }
      continue;
    }
    if (lines.every((l) => l.startsWith('- '))) {
      blocks.push({ type: 'ul', items: lines.map((l) => parseInlineLinks(l.slice(2).trim())) });
      continue;
    }
    if (lines.every((l) => /^\d+\.\s+/.test(l))) {
      blocks.push({ type: 'ol', items: lines.map((l) => parseInlineLinks(l.replace(/^\d+\.\s+/, '').trim())) });
      continue;
    }
    blocks.push({ type: 'p', runs: parseInlineLinks(lines.join(' ')) });
  }
  return blocks;
}

function escHtml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderRunsHtml(runs: ArticleInlineRun[]): string {
  return runs
    .map((r) => {
      if (r.type === 'link') return `<a href="${escHtml(r.href)}">${escHtml(r.label)}</a>`;
      if (r.type === 'strong') return `<strong>${escHtml(r.text)}</strong>`;
      return escHtml(r.text);
    })
    .join('');
}

export function renderArticleMarkdownHtml(content: string): string {
  const blocks = parseArticleBlocks(content);
  return blocks
    .map((b) => {
      if (b.type === 'h2') return `<h2>${renderRunsHtml(b.runs)}</h2>`;
      if (b.type === 'h3') return `<h3>${renderRunsHtml(b.runs)}</h3>`;
      if (b.type === 'ul') return `<ul>${b.items.map((it) => `<li>${renderRunsHtml(it)}</li>`).join('')}</ul>`;
      if (b.type === 'ol') return `<ol>${b.items.map((it) => `<li>${renderRunsHtml(it)}</li>`).join('')}</ol>`;
      return `<p>${renderRunsHtml(b.runs)}</p>`;
    })
    .join('');
}
