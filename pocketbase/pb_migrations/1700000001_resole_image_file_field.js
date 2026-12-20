/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const resoleItems = app.findCollectionByNameOrId("resole_items");
    const existing = resoleItems.fields.getByName("image");

    if (!existing || existing.type() !== "file") {
      if (existing) {
        resoleItems.fields.removeByName("image");
      }
      resoleItems.fields.add(
        new FileField({
          name: "image",
          maxSelect: 5,
          maxSize: 10485760,
          mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/heic"],
        })
      );
      app.save(resoleItems);
    }
  },
  (app) => {
    // No destructive rollback needed
  }
);
