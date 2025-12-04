import yaml from "js-yaml";
import fs from "fs";
import path from "path";

export default async function ramlGenerator({ specContent }) {
  let spec;

  try {
    spec = yaml.load(specContent);
  } catch (e) {
    return { error: "Invalid RAML input. YAML failed to parse." };
  }

  // === CURRENT SPRING BOOT PROJECT LOCATION ===
  const projectRoot = process.cwd();

  // === YOUR BASE PACKAGE (auto-detected or can be configured) ===
  const basePkg = "com.example.ecommerce";
  const basePath = path.join(
    projectRoot,
    "src/main/java",
    ...basePkg.split(".")
  );

  // === Create folders ===
  const folders = {
    models: path.join(basePath, "models"),
    controllers: path.join(basePath, "controllers"),
    services: path.join(basePath, "services")
  };

  Object.values(folders).forEach((folder) => {
    fs.mkdirSync(folder, { recursive: true });
  });

  // -----------------------------
  // 1. Generate Model Classes
  // -----------------------------
  const types = spec.types || {};
  Object.entries(types).forEach(([name, schema]) => {
    const className = capitalize(name);
    const filePath = path.join(folders.models, `${className}.java`);

    let fields = "";
    if (schema.properties) {
      for (const [prop, propSchema] of Object.entries(schema.properties)) {
        fields += `    private ${toJavaType(propSchema)} ${prop};\n`;
      }
    }

    const content = `
package ${basePkg}.models;

public class ${className} {
${fields}
}
`;

    fs.writeFileSync(filePath, content);
  });

  // -------------------------------------
  // 2. Generate Controllers and Services
  // -------------------------------------
  const resources = spec.resources || spec;

  if (Array.isArray(resources)) {
    resources.forEach((resource) => {
      generateResource(resource, folders, basePkg);
    });
  } else {
    Object.entries(resources).forEach(([uri, item]) => {
      if (item.methods || item.get || item.post) {
        generateFlattened(uri, item, folders, basePkg);
      }
    });
  }

  return {
    message: "Spring Boot code generated successfully in your current project!"
  };
}

// =======================================================================
// Helper Functions
// =======================================================================

function generateResource(resource, folders, basePkg) {
  const uri = resource.relativeUri;
  const className = toClassName(uri);

  const controllerName = `${className}Controller`;
  const serviceName = `${className}Service`;

  // CONTROLLER FILE
  const controllerPath = path.join(
    folders.controllers,
    `${controllerName}.java`
  );

  let controller = `
package ${basePkg}.controllers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import ${basePkg}.services.*;
import ${basePkg}.models.*;

@RestController
@RequestMapping("${uri}")
public class ${controllerName} {

    private final ${serviceName} service;

    public ${controllerName}(${serviceName} service) {
        this.service = service;
    }
`;

  resource.methods?.forEach((m) => {
    const http = m.method.toUpperCase();
    const op = capitalize(m.method);

    controller += `
    @${http}Mapping
    public ResponseEntity<?> handle${op}() {
        return ResponseEntity.ok(service.handle${op}());
    }
`;
  });

  controller += `}\n`;
  fs.writeFileSync(controllerPath, controller);

  // SERVICE FILE
  const servicePath = path.join(folders.services, `${serviceName}.java`);
  let service = `
package ${basePkg}.services;

import org.springframework.stereotype.Service;

@Service
public class ${serviceName} {

${resource.methods
  ?.map((m) => `    public String handle${capitalize(m.method)}() { return "OK"; }`)
  .join("\n\n")}
}
`;
  fs.writeFileSync(servicePath, service);
}

function generateFlattened(uri, node, folders, basePkg) {
  const className = toClassName(uri);
  const controllerName = `${className}Controller`;
  const serviceName = `${className}Service`;

  const controllerPath = path.join(
    folders.controllers,
    `${controllerName}.java`
  );
  const servicePath = path.join(folders.services, `${serviceName}.java`);

  let controller = `
package ${basePkg}.controllers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import ${basePkg}.services.*;
import ${basePkg}.models.*;

@RestController
@RequestMapping("${uri}")
public class ${controllerName} {

    private final ${serviceName} service;

    public ${controllerName}(${serviceName} service) {
        this.service = service;
    }
`;

  Object.entries(node).forEach(([method, detail]) => {
    if (["get", "post", "put", "delete"].includes(method)) {
      const op = capitalize(method);
      controller += `
    @${method.toUpperCase()}Mapping
    public ResponseEntity<?> handle${op}() {
        return ResponseEntity.ok(service.handle${op}());
    }
`;
    }
  });

  controller += `}\n`;
  fs.writeFileSync(controllerPath, controller);

  // Service
  const methods = Object.keys(node).filter((m) =>
    ["get", "post", "put", "delete"].includes(m)
  );

  let service = `
package ${basePkg}.services;

import org.springframework.stereotype.Service;

@Service
public class ${serviceName} {

${methods
  .map((m) => `    public String handle${capitalize(m)}() { return "OK"; }`)
  .join("\n\n")}
}
`;
  fs.writeFileSync(servicePath, service);
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function toClassName(uri) {
  return uri
    .replace(/[{}]/g, "")
    .replace(/\//g, "_")
    .replace(/_+/g, "_")
    .replace(/^_/, "")
    .replace(/_([a-z])/g, (m, p1) => p1.toUpperCase())
    .replace(/^[a-z]/, (m) => m.toUpperCase());
}

function toJavaType(propSchema) {
  if (typeof propSchema === "string") return mapType(propSchema);
  if (propSchema.type) return mapType(propSchema.type);
  return "String";
}

function mapType(t) {
  const map = {
    string: "String",
    number: "Double",
    integer: "Integer",
    boolean: "Boolean",
    datetime: "LocalDateTime",
    array: "List",
    object: "Object"
  };
  return map[t] || "String";
}
