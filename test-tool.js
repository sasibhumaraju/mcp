import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const ramlText = `#%RAML 1.0
title: E-Commerce API
version: v1
baseUri: https://api.example.com/v1

types:
  User:
    type: object
    properties:
      id: string
      name: string
      email: string
      password: string
      createdAt: datetime
      updatedAt: datetime

  AuthRequest:
    type: object
    properties:
      email: string
      password: string

  AuthResponse:
    type: object
    properties:
      token: string
      user: User

  Product:
    type: object
    properties:
      id: string
      name: string
      description: string
      images: string[]
      price: number
      discount: number
      stock: integer
      categoryId: string
      createdAt: datetime
      updatedAt: datetime

  Category:
    type: object
    properties:
      id: string
      name: string
      parentId: string

  CartItem:
    type: object
    properties:
      productId: string
      quantity: integer

  Order:
    type: object
    properties:
      id: string
      userId: string
      items: CartItem[]
      totalAmount: number
      status: string
      addressId: string
      createdAt: datetime

  Address:
    type: object
    properties:
      id: string
      userId: string
      line1: string
      line2: string
      city: string
      state: string
      postalCode: string
      country: string

/users:
  post:
    body:
      application/json:
        type: User
    responses:
      201:
        body:
          application/json:
            type: User

  /login:
    post:
      body:
        application/json:
          type: AuthRequest
      responses:
        200:
          body:
            application/json:
              type: AuthResponse

  /{userId}:
    get:
      responses:
        200:
          body:
            application/json:
              type: User

/products:
  get:
    queryParameters:
      search: string
      categoryId: string
      minPrice: number
      maxPrice: number
      sort: string
      page: integer
      limit: integer
    responses:
      200:
        body:
          application/json:
            type: Product[]

  post:
    body:
      application/json:
        type: Product
    responses:
      201:
        body:
          application/json:
            type: Product

  /{productId}:
    get:
      responses:
        200:
          body:
            application/json:
              type: Product
    put:
      body:
        application/json:
          type: Product
      responses:
        200:
          body:
            application/json:
              type: Product
    delete:
      responses:
        204:

/categories:
  get:
    responses:
      200:
        body:
          application/json:
            type: Category[]

  post:
    body:
      application/json:
        type: Category
    responses:
      201:
        body:
          application/json:
            type: Category

  /{categoryId}:
    get:
      responses:
        200:
          body:
            application/json:
              type: Category

/cart:
  get:
    responses:
      200:
        body:
          application/json:
            type: CartItem[]

  post:
    body:
      application/json:
        type: CartItem
    responses:
      201:
        body:
          application/json:
            type: CartItem

  /{productId}:
    put:
      body:
        application/json:
          properties:
            quantity: integer
      responses:
        200:
          body:
            application/json:
              type: CartItem
    delete:
      responses:
        204:

/orders:
  get:
    queryParameters:
      status: string
      page: integer
      limit: integer
    responses:
      200:
        body:
          application/json:
            type: Order[]

  post:
    body:
      application/json:
        properties:
          addressId: string
    responses:
      201:
        body:
          application/json:
            type: Order

  /{orderId}:
    get:
      responses:
        200:
          body:
            application/json:
              type: Order
    put:
      body:
        application/json:
          properties:
            status: string
      responses:
        200:
          body:
            application/json:
              type: Order

/addresses:
  get:
    responses:
      200:
        body:
          application/json:
            type: Address[]

  post:
    body:
      application/json:
        type: Address
    responses:
      201:
        body:
          application/json:
            type: Address

  /{addressId}:
    get:
      responses:
        200:
          body:
            application/json:
              type: Address
    put:
      body:
        application/json:
          type: Address
      responses:
        200:
          body:
            application/json:
              type: Address
    delete:
      responses:
        204:
`;

async function main() {
  const transport = new StdioClientTransport({
    command: "node",
    args: ["index.js"],
    cwd: process.cwd()
  });

  const client = new Client({
    name: "test-client",
    version: "1.0.0"
  }, {
    capabilities: {}
  });

  try {
    await client.connect(transport);
    console.log("✓ Connected to MCP server");

    // List available tools
    const toolList = await client.listTools();
    console.log("\n✓ Available tools:", toolList.tools.map(t => t.name).join(", "));

    // Call RAML-to-SpringBoot-Generator
    console.log("\n▶ Calling RAML-to-SpringBoot-Generator...");
    const result = await client.callTool({
      name: "RAML-to-SpringBoot-Generator",
      arguments: { validRamlText: ramlText }
    });

    console.log("\n✓ Generation Result:");
    console.log(JSON.stringify(result, null, 2));

  } catch (error) {
    console.error("✗ Error:", error.message);
  } finally {
    await client.close();
  }
}

main();
