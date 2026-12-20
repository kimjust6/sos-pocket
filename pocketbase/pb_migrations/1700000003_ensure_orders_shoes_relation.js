/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const orders = app.findCollectionByNameOrId("orders");
    const resoleItems = app.findCollectionByNameOrId("resole_items");

    if (!orders.fields.getByName("shoes")) {
      orders.fields.add(
        new RelationField({
          name: "shoes",
          collectionId: resoleItems.id,
          maxSelect: 99,
        })
      );
      app.save(orders);
    }
  },
  (app) => {
    // No rollback needed
  }
);
