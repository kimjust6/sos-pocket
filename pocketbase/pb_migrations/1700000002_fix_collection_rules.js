/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const setPublicCreate = (name) => {
      const col = app.findCollectionByNameOrId(name);
      col.createRule = "";
      app.save(col);
    };

    setPublicCreate("users");
    setPublicCreate("addresses");
    setPublicCreate("resole_items");
    setPublicCreate("orders");
    setPublicCreate("order_items");
  },
  (app) => {
    // No rollback needed
  }
);
