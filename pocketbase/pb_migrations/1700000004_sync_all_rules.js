/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId("users");
    users.listRule =
      'id = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"';
    users.viewRule =
      'id = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"';
    users.createRule = "";
    users.updateRule = 'id = @request.auth.id || @request.auth.role = "admin"';
    app.save(users);

    for (const name of ["addresses", "resole_items", "orders"]) {
      const col = app.findCollectionByNameOrId(name);
      col.listRule =
        'user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"';
      col.viewRule =
        'user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee"';
      col.createRule = "";
      col.updateRule =
        name === "addresses"
          ? 'user = @request.auth.id || @request.auth.role = "admin"'
          : '@request.auth.role = "admin" || @request.auth.role = "employee"';
      col.deleteRule =
        name === "addresses"
          ? 'user = @request.auth.id || @request.auth.role = "admin"'
          : '@request.auth.role = "admin"';
      app.save(col);
    }

    const orderItems = app.findCollectionByNameOrId("order_items");
    orderItems.listRule = '@request.auth.id != ""';
    orderItems.viewRule = '@request.auth.id != ""';
    orderItems.createRule = "";
    orderItems.updateRule = '@request.auth.role = "admin"';
    orderItems.deleteRule = '@request.auth.role = "admin"';
    app.save(orderItems);
  },
  (app) => {
    // No rollback needed
  }
);
