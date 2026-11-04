// Markdown szerkesztő segédfüggvények: tiszta függvények, a szöveget és a kijelölést adják vissza

// A kijelölt részt a before és after jelek közé teszi (pl. **félkövér**).
// Ha nincs kijelölés, a placeholder szöveget teszi közéjük.
export function wrapSelection(text, start, end, before, after, placeholder) {
  let kijelolt = text.slice(start, end);
  if (start === end && placeholder) {
    kijelolt = placeholder;
  }

  const ujSzoveg = text.slice(0, start) + before + kijelolt + after + text.slice(end);
  const ujStart = start + before.length;
  const ujEnd = ujStart + kijelolt.length;

  return { text: ujSzoveg, selectionStart: ujStart, selectionEnd: ujEnd };
}

// A snippetet a kurzor helyére szúrja, a kurzor utána áll
export function insertAtCursor(text, pos, snippet) {
  const ujSzoveg = text.slice(0, pos) + snippet + text.slice(pos);
  const ujPoz = pos + snippet.length;

  return { text: ujSzoveg, selectionStart: ujPoz, selectionEnd: ujPoz };
}

// A kijelölt sorok (vagy a kurzor sora) elé teszi az előtagot (pl. '## ', '- ', '> ')
export function prefixLines(text, start, end, prefix) {
  // Az első érintett sor eleje
  let sorEleje = 0;
  if (start > 0) {
    sorEleje = text.lastIndexOf('\n', start - 1) + 1;
  }

  // Ha a kijelölés egy sor legelején ér véget, az a sor már nem számít bele
  let vegePoz = end;
  if (end > start && text[end - 1] === '\n') {
    vegePoz = end - 1;
  }

  // Az utolsó érintett sor vége
  let sorVege = text.indexOf('\n', vegePoz);
  if (sorVege === -1) {
    sorVege = text.length;
  }

  const sorok = text.slice(sorEleje, sorVege).split('\n');
  const ujSorok = sorok.map((sor) => prefix + sor);

  const ujSzoveg = text.slice(0, sorEleje) + ujSorok.join('\n') + text.slice(sorVege);

  return {
    text: ujSzoveg,
    selectionStart: start + prefix.length,
    selectionEnd: end + prefix.length * sorok.length
  };
}
