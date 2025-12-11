export function normalizeToolName(name) {
  return name.trim().toLowerCase();
}

export function diffTools({ toolsNeeded, userTools, inventory }) {
  const normalizedNeeded = toolsNeeded.map(normalizeToolName);
  const owned = new Set(userTools.map(normalizeToolName));
  const availability = new Map(
    inventory.tools.map((tool) => [normalizeToolName(tool.name), tool])
  );

  const haveAlready = [];
  const needToAcquire = [];
  const substitutes = [];

  for (const tool of normalizedNeeded) {
    if (owned.has(tool)) {
      haveAlready.push(tool);
      continue;
    }

    const record = availability.get(tool);
    if (!record || !record.available) {
      needToAcquire.push(tool);
      if (record?.alternative) {
        substitutes.push({ name: tool, alternative: record.alternative });
      }
    }
  }

  return { haveAlready, needToAcquire, substitutes };
}
