/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId("users");
    users.listRule =
      '@request.auth.id != "" && (id = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee")';
    users.viewRule =
      '@request.auth.id != "" && (id = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee")';
    users.createRule =
      '@request.body.role:isset = false || @request.body.role = "user"';
    users.updateRule =
      '(id = @request.auth.id && (@request.body.role:isset = false || @request.body.role = @request.auth.role)) || @request.auth.role = "admin"';
    app.save(users);

    const addresses = app.findCollectionByNameOrId("addresses");
    addresses.listRule =
      '@request.auth.id != "" && (user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee")';
    addresses.viewRule =
      '@request.auth.id != "" && (user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee")';
    addresses.createRule =
      '@request.auth.id != "" && (@request.body.user = @request.auth.id || @request.auth.role = "admin")';
    addresses.updateRule =
      '@request.auth.id != "" && ((user = @request.auth.id && (@request.body.user:isset = false || @request.body.user = @request.auth.id)) || @request.auth.role = "admin")';
    addresses.deleteRule =
      '@request.auth.id != "" && (user = @request.auth.id || @request.auth.role = "admin")';
    app.save(addresses);

    for (const name of ["resole_items", "orders"]) {
      const col = app.findCollectionByNameOrId(name);
      col.listRule =
        '@request.auth.id != "" && (user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee")';
      col.viewRule =
        '@request.auth.id != "" && (user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee")';
      col.createRule =
        '(@request.auth.id = "" && @request.body.user:isset = false) || (@request.auth.id != "" && (@request.body.user:isset = false || @request.body.user = @request.auth.id)) || @request.auth.role = "admin"';
      col.updateRule =
        '@request.auth.role = "admin" || @request.auth.role = "employee"';
      col.deleteRule = '@request.auth.role = "admin"';
      app.save(col);
    }

    const orderItems = app.findCollectionByNameOrId("order_items");
    orderItems.listRule =
      '@request.auth.id != "" && (order.user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee")';
    orderItems.viewRule =
      '@request.auth.id != "" && (order.user = @request.auth.id || @request.auth.role = "admin" || @request.auth.role = "employee")';
    orderItems.createRule =
      '@request.auth.role = "admin" || @request.auth.role = "employee"';
    orderItems.updateRule = '@request.auth.role = "admin"';
    orderItems.deleteRule = '@request.auth.role = "admin"';
    app.save(orderItems);
  },
  (app) => {
    // No rollback needed
  }
);
