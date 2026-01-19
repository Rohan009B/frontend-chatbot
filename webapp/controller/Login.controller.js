sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";


    return Controller.extend("zchatbot.zchatbot.controller.Login", {
        onLoginPress: function () {
            var sUser = this.getView().byId("usernameInput")?.getValue();
            var sPass = this.getView().byId("passwordInput")?.getValue();

            // Local JSON file se credentials read karna
            var oModel = new sap.ui.model.json.JSONModel();
            oModel.loadData("model/userData.json");

            oModel.attachRequestCompleted(function () {
                var oData = oModel.getData();
                if (sUser === oData.validUser && sPass === oData.validPass) {
                    this.getOwnerComponent().getRouter().navTo("View1");
                } else {
                    MessageToast.show("Galat user ya password!");
                }
            }.bind(this));
        },
        onFlip: function () {
            var oLogin = this.byId("loginForm");
            var oRegister = this.byId("registerForm");
            var oFlip = this.byId("flipContainer");
            oFlip.toggleStyleClass("lg_flipped");

            if (oLogin.hasStyleClass("lg_visible")) {
                oLogin.removeStyleClass("lg_visible");
                oLogin.addStyleClass("lg_hidden");

                oRegister.setVisible(true);
                oRegister.removeStyleClass("lg_hidden");
                oRegister.addStyleClass("lg_visible");
                oLogin.setVisible(false);
            } else {
                oRegister.removeStyleClass("lg_visible");
                oRegister.addStyleClass("lg_hidden");

                oLogin.setVisible(true);
                oLogin.removeStyleClass("lg_hidden");
                oLogin.addStyleClass("lg_visible");
                oRegister.setVisible(false);
            }
        }



    });
});