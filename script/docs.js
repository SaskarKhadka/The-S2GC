const docsContent = document.getElementById("docs-content");
const readmeUrl = new URL("./README.md", document.baseURI).href;

// Render the local README's inline Markdown without interpreting raw HTML.
function appendDocsInline(element, text, readmeUrl) {
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let offset = 0;

  for (const match of text.matchAll(pattern)) {
    element.append(document.createTextNode(text.slice(offset, match.index)));
    if (match[1] !== undefined) {
      const code = document.createElement("code");
      code.textContent = match[1];
      element.append(code);
    } else if (match[2] !== undefined) {
      const strong = document.createElement("strong");
      strong.textContent = match[2];
      element.append(strong);
    } else {
      const link = document.createElement("a");
      link.textContent = match[3];
      link.href = new URL(match[4], readmeUrl).href;
      if (["http:", "https:", "file:"].includes(link.protocol)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        element.append(link);
      } else {
        element.append(document.createTextNode(match[3]));
      }
    }
    offset = match.index + match[0].length;
  }

  element.append(document.createTextNode(text.slice(offset)));
}

function renderDocs(markdown, readmeUrl) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const content = document.createDocumentFragment();
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    i++;
    if (!line) continue;

    if (line.startsWith("```")) {
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i++]);
      }
      if (i < lines.length) i++;
      const pre = document.createElement("pre");
      const code = document.createElement("code");
      code.textContent = codeLines.join("\n");
      pre.append(code);
      content.append(pre);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const title = document.createElement(`h${heading[1].length}`);
      appendDocsInline(title, heading[2], readmeUrl);
      content.append(title);
      continue;
    }

    const picture = line.match(/^!\[([^\]]*)\]\((\S+)(?:\s+"([^"]*)")?\)$/);
    if (picture) {
      const img = document.createElement("img");
      img.src = new URL(picture[2], readmeUrl).href;
      img.alt = picture[1];
      if (picture[3]) img.title = picture[3];
      img.loading = "lazy";
      content.append(img);
      continue;
    }

    if (line.startsWith("|") && /^\s*\|[\s:|\-]+\|\s*$/.test(lines[i] || "")) {
      const table = document.createElement("table");
      const head = table.createTHead();
      const body = table.createTBody();
      const addRow = (section, row, tag) => {
        const tr = section.insertRow();
        for (const value of row.replace(/^\s*\|\s*|\s*\|\s*$/g, "").split("|")) {
          const cell = document.createElement(tag);
          appendDocsInline(cell, value.trim(), readmeUrl);
          tr.append(cell);
        }
      };
      addRow(head, line, "th");
      i++; // Skip the Markdown header separator.
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        addRow(body, lines[i++], "td");
      }
      const wrapper = document.createElement("div");
      wrapper.className = "docs-table-container";
      wrapper.append(table);
      content.append(wrapper);
      continue;
    }

    if (/^(?:[-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\d+\./.test(line);
      const pattern = ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/;
      const list = document.createElement(ordered ? "ol" : "ul");
      i--;
      while (i < lines.length && pattern.test(lines[i])) {
        const item = document.createElement("li");
        appendDocsInline(item, lines[i++].replace(pattern, ""), readmeUrl);
        list.append(item);
      }
      content.append(list);
      continue;
    }

    const paragraph = document.createElement("p");
    appendDocsInline(paragraph, line, readmeUrl);
    content.append(paragraph);
  }

  docsContent.replaceChildren(content);
}

async function loadDocs() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(readmeUrl, {
      cache: "no-cache",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Documentation unavailable");
    renderDocs(await response.text(), response.url || readmeUrl);
  } catch (error) {
    docsContent.textContent = "Unable to load the documentation. ";
    const link = document.createElement("a");
    link.href = readmeUrl;
    link.textContent = "Open README.md";
    docsContent.append(link);
  } finally {
    clearTimeout(timeout);
  }
}

loadDocs();
