sap.ui.define([
  "sap/ui/core/UIComponent"
], function (UIComponent) {
  "use strict";

  return UIComponent.extend("zchatbot.zchatbot.Component", {
    metadata: {
      manifest: "json"
    },

    init: function () {
      UIComponent.prototype.init.apply(this, arguments);

      // 🔥 THIS IS REQUIRED
      this.getRouter().initialize();
      var sTheme = localStorage.getItem("theme");
      if (sTheme === "dark") {
        sap.ui.getCore().applyTheme("sap_fiori_3_dark");
      }
    }
  });
});
