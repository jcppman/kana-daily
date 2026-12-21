export function validate(day, rows) {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(day) ||
    new Date(day).toISOString().slice(0, 10) !== day
  )
    throw Error("Invalid date");
  if (!Array.isArray(rows) || rows.length !== 25)
    throw Error("Expected 25 cards");
  const seen = new Set();
  return rows.map((r, i) => {
    const vocab = i < 20;
    const fields = vocab
      ? ["ja", "zh", "example", "translation"]
      : ["ja", "zh", "context", "icon"];
    const bad = () => {
      throw Error("Invalid card " + (i + 1));
    };
    for (const f of fields)
      if (typeof r[f] !== "string" || !r[f].trim() || r[f].length > 120) bad();
    if (seen.has(r.ja) || !/[ぁ-んァ-ヶ]/u.test(r.ja)) bad();
    seen.add(r.ja);
    if (
      vocab &&
      (!(i < 10 ? /^[ぁ-んー]+$/u : /^[ァ-ヶー]+$/u).test(r.ja) ||
        !r.example.includes(r.ja))
    )
      bad();
    return Object.fromEntries(fields.map((f) => [f, r[f]]));
  });
}

export function speechText(row, field) {
  const text = row[field + "Speech"] ?? row[field];
  if (
    typeof text !== "string" ||
    text.length > 120 ||
    !/[ぁ-んァ-ヶ一-龯]/u.test(text)
  )
    throw Error("Invalid speech text for " + row.ja);
  return text.replaceAll(" ", "");
}
