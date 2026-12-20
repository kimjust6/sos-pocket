/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const getOrCreate = (name, buildConfig) => {
      try {
        return app.findCollectionByNameOrId(name);
      } catch (_) {
        const col = new Collection(buildConfig());
        app.save(col);
        return col;
      }
    };

    // 1. Extend built-in users collection
    const users = app.findCollectionByNameOrId("users");

    if (!users.fields.getByName("phone")) {
      users.fields.add(new TextField({ name: "phone" }));
    }
    if (!users.fields.getByName("role")) {
      users.fields.add(
        new SelectField({
          name: "role",
          values: ["user", "admin", "employee"],
          maxSelect: 1,
        })
      );
    }
    if (!users.fields.getByName("toc_accepted")) {
      users.fields.add(new BoolField({ name: "toc_accepted" }));
    }

    users.listRule =
      'id = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"';
    users.viewRule =
      'id = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"';
    users.createRule = "";
    users.updateRule = 'id = @request.auth.id || @request.auth.role = "admin"';
    app.save(users);

    // 2. addresses
    const addresses = getOrCreate("addresses", () => ({
      name: "addresses",
      type: "base",
      listRule:
        'user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"',
      viewRule:
        'user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"',
      createRule: "",
      updateRule: 'user = @request.auth.id || @request.auth.role = "admin"',
      deleteRule: 'user = @request.auth.id || @request.auth.role = "admin"',
      fields: [
        {
          name: "user",
          type: "relation",
          collectionId: users.id,
          maxSelect: 1,
        },
        {
          name: "type",
          type: "select",
          values: ["billing", "shipping"],
          maxSelect: 1,
        },
        { name: "first_name", type: "text" },
        { name: "last_name", type: "text" },
        { name: "phone", type: "text" },
        { name: "street_line1", type: "text" },
        { name: "street_line2", type: "text" },
        { name: "city", type: "text" },
        { name: "province", type: "text" },
        { name: "postal_code", type: "text" },
        { name: "country", type: "text" },
      ],
    }));

    // 3. resole_items
    const resoleItems = getOrCreate("resole_items", () => ({
      name: "resole_items",
      type: "base",
      listRule:
        'user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"',
      viewRule:
        'user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"',
      createRule: "",
      updateRule:
        '@request.auth.role = "admin" || @request.auth.role = "employee"',
      deleteRule: '@request.auth.role = "admin"',
      fields: [
        {
          name: "user",
          type: "relation",
          collectionId: users.id,
          maxSelect: 1,
        },
        { name: "size", type: "number" },
        { name: "manufacturer", type: "text" },
        { name: "model", type: "text" },
        { name: "service_type", type: "text" },
        { name: "addons", type: "text" },
        { name: "location", type: "text" },
        {
          name: "image",
          type: "file",
          maxSelect: 5,
          maxSize: 10485760,
          mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/heic"],
        },
        {
          name: "status",
          type: "select",
          values: ["Ordered", "In Progress", "Completed", "Cancelled"],
          maxSelect: 1,
        },
      ],
    }));

    // 4. orders
    const orders = getOrCreate("orders", () => ({
      name: "orders",
      type: "base",
      listRule:
        'user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"',
      viewRule:
        'user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"',
      createRule: "",
      updateRule:
        '@request.auth.role = "admin" || @request.auth.role = "employee"',
      deleteRule: '@request.auth.role = "admin"',
      fields: [
        {
          name: "user",
          type: "relation",
          collectionId: users.id,
          maxSelect: 1,
        },
        {
          name: "shipping_address",
          type: "relation",
          collectionId: addresses.id,
          maxSelect: 1,
        },
        {
          name: "billing_address",
          type: "relation",
          collectionId: addresses.id,
          maxSelect: 1,
        },
        {
          name: "shoes",
          type: "relation",
          collectionId: resoleItems.id,
          maxSelect: 99,
        },
        { name: "order_status", type: "text" },
        { name: "payment_status", type: "text" },
        { name: "delivery_type", type: "text" },
        { name: "order_notes", type: "json" },
        { name: "subtotals", type: "number" },
        { name: "tax", type: "number" },
        { name: "shipping_amount", type: "number" },
        { name: "discount", type: "number" },
      ],
    }));

    // 5. order_items
    getOrCreate("order_items", () => ({
      name: "order_items",
      type: "base",
      listRule: '@request.auth.id != ""',
      viewRule: '@request.auth.id != ""',
      createRule: "",
      updateRule: '@request.auth.role = "admin"',
      deleteRule: '@request.auth.role = "admin"',
      fields: [
        {
          name: "order",
          type: "relation",
          collectionId: orders.id,
          maxSelect: 1,
        },
        { name: "product_name", type: "text" },
        { name: "variant_name", type: "text" },
        { name: "quantity", type: "number" },
        { name: "unit_price", type: "number" },
        { name: "unit_tax", type: "number" },
      ],
    }));
  },
  (app) => {
    for (const name of ["order_items", "orders", "resole_items", "addresses"]) {
      try {
        const col = app.findCollectionByNameOrId(name);
        app.delete(col);
      } catch (_) {}
    }
  }
);
