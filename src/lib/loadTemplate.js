import fs from "fs";
import path from "path";

export function loadTemplate(file, variables = {}) {
  let html = fs.readFileSync(
    path.join(process.cwd(), "src/lib/mail", file),
    "utf8"
  );

  Object.keys(variables).forEach((key) => {
    html = html.replaceAll(`{{${key}}}`, variables[key]);
  });

  return html;
}
