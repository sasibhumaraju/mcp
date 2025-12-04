
import pkg from 'webapi-parser';
const { WebApiParser } = pkg;

export default async function validateRaml(ramlText) {

  let reportOut = {
    isValid: false,
    message: "",
    errors: ""
  };

  try {
    // await each async step
    const model = await WebApiParser.raml10.parse(ramlText, "in-memory.raml");
    const resolved = await WebApiParser.raml10.resolve(model);
    const report = await WebApiParser.raml10.validate(resolved);

    if (report.conforms) {
      reportOut.isValid = true;
      reportOut.message = 'RAML is valid.';
      return reportOut;
    }

    // Build structured error list
    const results = report.results || [];
    reportOut.errors = results.map(r => {
      const line = r.position?.startLine ?? null;
      return {
        severity: r.severity,
        message: r.message,
        line
      };
    }).join('\n') || 'Validation failed';
    reportOut.message = "RAML is invalid";
    return reportOut;

  } catch (error) {
    reportOut.isValid = false;
    reportOut.message = `Validation error: ${err?.message ?? String(err)}`;
    reportOut.errors = JSON.stringify(error);
    return reportOut;
  }
}
