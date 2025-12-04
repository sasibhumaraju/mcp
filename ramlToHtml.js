
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execP = promisify(exec);

export async function ramlToHtml(validRamlText) {

  var rs = {
    html: "",
    stdout: "",
    stderr: ""
  }
  
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'raml-html-'));
  const ramlFile = path.join(tmpDir, 'api.raml');
  const htmlFile = path.join(tmpDir, 'api.html');

  try {
    await fs.writeFile(ramlFile, validRamlText, 'utf8');

    let cmd = `npx --yes raml2html -i "${ramlFile}" -o "${htmlFile}"`;

    const { stdout, stderr } = await execP(cmd, { timeout: timeoutMs });

    const html = await fs.readFile(htmlFile, 'utf8');
    rs.html = html;
    rs.stdout = stdout ?? "";
    rs.stderr = stderr ?? "";
    return rs;
  } catch (err) {
    // Capture stdout/stderr when the CLI fails (execP error often contains them)
    rs.stdout = err?.stdout ?? rs.stdout;
    rs.stderr = err?.stderr ?? (err?.message ?? String(err));
    // Return the standardized result object even on error
    return rs;
  } finally {

    try { await fs.rm(tmpDir, { recursive: true, force: true }); } catch (e) {}
  }
}
