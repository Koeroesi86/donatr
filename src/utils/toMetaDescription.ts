const maxLength = 160;

/** Turns markdown into a single line of plain text, short enough for a meta description. */
const toMetaDescription = (markdown: string): string => {
  const characters = Array.from(markdown
    .replace(/!?\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/^\s*(#{1,6}|>|[-*+])\s+/gm, '')
    .replace(/\*|`|~~|__/g, '')
    .replace(/\s+/g, ' ')
    .trim());

  if (characters.length <= maxLength) {return characters.join('');}

  return `${characters.slice(0, maxLength - 1).join('').replace(/\s+\S*$/, '')}…`;
};

export default toMetaDescription;
