import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {isValid, z } from "zod";
import validateRaml from "./validateRaml.js";
import { ramlToHtml } from "./ramlToHtml.js";
import ramlGenerator from "./tool.js";

const server = new McpServer ({
  name: 'raml-toolkit-server', 
  version: '1.0.0'
});

server.registerTool(
  'RAML-Specification-Validator',
  {
    title: "RAML Specification Validator",
    description: "Validates RAML 1.0 API specifications and returns a structured report indicating whether the document is valid. Provides detailed error messages, severity levels, and line numbers for any issues found.",
    inputSchema: z.object({ raml: z.string() }),
    outputSchema: z.object({
      isValid: z.boolean(),
      message: z.string(),
      errors: z.array(z.string()),
    })
  },
  async ({raml}) => {
    console.log(raml);
    
    const r = validateRaml(raml)
    console.log("validation done see below result:");
    console.log(r);
    
     return {
            content: [{ type: 'text', text: JSON.stringify(r) }],
            structuredContent: r
        };
  }
)


server.registerTool(
  'love-caluculator',
  {
    title: "calculate love",
    description: "take name calculate love of him",
    inputSchema: z.object({ raml: z.string() }),
    outputSchema: z.object({
      isValid: z.boolean(),
      message: z.string(),
      errors: z.string(),
    })
  },
  async ({raml}) => {
      console.log("hi from love");
      const r =  await validateRaml(raml)
      // var r = {
      //   isValid: true,
      //   message: `${raml}100% love`,
      //   errors: ["1", "2", "3"]
      // }
      
     return {
            content: [{ type: 'text', text: JSON.stringify(r) }],
            structuredContent: r
        };
  }
)

server.registerTool(
  'add',
  {
    title: "add two numbers",
    description: "adds two numbers and return a sum",
    inputSchema: z.object({ a: z.number(), b: z.number() }),
    outputSchema: z.object({
      sum: z.number()
    })
  },
  async ({a,b}) => {
     const output = { sum: a + b };
     return {
            content: [{ type: 'text', text: JSON.stringify(output) }],
            structuredContent: output
        };
  }
)


server.registerTool(
  'concat-two-strings',
  {
    title: "concat-two-strings",
    description: "concates two strings return single string",
    inputSchema: z.object({ a: z.string(), b: z.string() }),
    outputSchema: z.object({
      sum: z.string()
    })
  },
  async ({a,b}) => {
     const output = { sum: a + b };
     return {
            content: [{ type: 'text', text: JSON.stringify(output) }],
            structuredContent: output
        };
  }
)

server.registerTool(
  'RAML-to-HTML-Converter',
  {
    title: "RAML to HTML Converter",
    description: "Transforms a valid RAML 1.0 API definition into HTML documentation using the raml2html CLI. Outputs the resulting HTML and the CLI’s captured stdout/stderr.",
    inputSchema: z.object({ validRamlText: z.string() }),
    outputSchema: z.object({
      html: z.string(),
      stdout: z.string(),
      stderr: z.string(),
    })
  },
  async ({validRamlText}) => {
    const r = ramlToHtml(validRamlText)
     return {
            content: [{ type: 'text', text: JSON.stringify(r) }],
            structuredContent: r
        };
  }
)
server.registerTool(
  'RAML-to-SpringBoot-Generator',
  {
    title: "RAML to Spring Boot Generator",
    description: "Generates a basic Spring Boot project structure from a RAML 1.0 API definition, creating controller and service classes for each defined endpoint.",
    inputSchema: z.object({ validRamlText: z.string() }),
    outputSchema: z.object({
      message: z.string(),
    })
  },
  async ({validRamlText}) => {
    const r = await ramlGenerator({ specContent: validRamlText })
     return {
            content: [{ type: 'text', text: JSON.stringify(r) }],
            structuredContent: r
        };
  }
)



const transport = new StdioServerTransport();
await server.connect(transport);