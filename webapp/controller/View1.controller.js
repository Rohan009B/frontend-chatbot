sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], (Controller, JSONModel) => {
    "use strict";

    return Controller.extend("zchatbot.zchatbot.controller.View1", {
        onInit() {
            this.fileContents = [];

            const oModel = new JSONModel({
                chat: []
            });
            this.getView().setModel(oModel, "chatModel");
        },
        onSendPress: function () {
            const oInput = this.byId("userInput");
            const oFileUploader = this.byId("fileUploader");
            const sQuestion = oInput.getValue();
            const oFile = this._selectedFile;

            if (!sQuestion && !oFile) {
                return;
            }
            this._addMessage("User", sQuestion || "Sent a file");

            const formData = new FormData();
            formData.append("question", sQuestion);
            if (oFile) {
                formData.append("file", oFile);
            }
            oInput.setValue("");
            oFileUploader.setValue("");
            this._selectedFile = null;

            fetch("https://backend-chatbot.onrender.com/chat", {
                method: "POST",
                body: formData
            })
                .then(res => res.json())
                .then(data => {
                    console.log("🤖 Response:", data);
                    this._addMessage("Bot", data.reply);
                })
                .catch(err => {
                    console.error("Error:", err);
                    this._addMessage("Bot", "Sorry, server connection failed ❌");
                });
        },

        _addMessage: function (sSender, sText) {
            var oMessagesBox = this.byId("messagesBox");
            var bIsUser = (sSender === "User");
            var oFormattedText = new sap.m.FormattedText({
                htmlText: ""
            });

            var oHBox = new sap.m.HBox({
                justifyContent: bIsUser ? "End" : "Start",
                width: "100%",
                items: [
                    new sap.m.VBox({
                        items: [oFormattedText]
                    }).addStyleClass(`chatBubble ${bIsUser ? "userBubble" : "botBubble"}`)
                ]
            }).addStyleClass("sapUiSmallMarginBottom");

            oMessagesBox.addItem(oHBox);

            if (bIsUser) {
                var sUserFormatted = sText.replace(/\n/g, "<br>");
                oFormattedText.setHtmlText(sUserFormatted);
            } else {
                this._startTypingEffect(oFormattedText, sText);
            }

            this._scrollToBottom();
        },

        _startTypingEffect: function (oControl, sFullText) {
            var aWords = sFullText.split(" ");
            var iIndex = 0;
            var sCurrentText = "";

            var oInterval = setInterval(() => {
                if (iIndex < aWords.length) {
                    sCurrentText += aWords[iIndex] + " ";
                    var sFormattedText = sCurrentText
                        .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                        .replace(/\|/g, " ")
                        .replace(/---|---|---/g, "")
                        .replace(/\n/g, "<br>")
                        .replace(/##/g, " ");

                    oControl.setHtmlText(sFormattedText);

                    iIndex++;
                    this._scrollToBottom();
                } else {
                    clearInterval(oInterval);
                }
            }, 40);
        },

        _scrollToBottom: function () {
            var oScroll = this.byId("chatScrollContainer");
            if (oScroll) {
                setTimeout(() => {
                    oScroll.scrollTo(0, 99999, 0);
                }, 50);
            }
        },
        onThemeToggle: function (oEvent) {
            var bDark = oEvent.getParameter("state");

            if (bDark) {
                sap.ui.getCore().applyTheme("sap_fiori_3_dark");
                localStorage.setItem("theme", "dark");
            } else {
                sap.ui.getCore().applyTheme("sap_fiori_3");
                localStorage.setItem("theme", "light");
            }
        },
        onFileSelect: function (oEvent) {
            const oFile = oEvent.getParameter("files")[0];
            this._selectedFile = oFile;

            console.log("📂 Selected file:", oFile);
            sap.m.MessageToast.show("File selected: " + oFile.name);
        },
        onSpeak: function () {
            var that = this;

            if (!window.webkitSpeechRecognition) {
                sap.m.MessageToast.show("Speech Recognition not supported ❌");
                return;
            }

            var recognition = new window.webkitSpeechRecognition();
            recognition.lang = "en-IN";
            recognition.continuous = false;
            recognition.interimResults = false;

            recognition.onresult = function (event) {
                var sSpokenText = event.results[0][0].transcript;
                that.byId("userInput").setValue(sSpokenText);
                that.onSendPress();
            };

            recognition.onerror = function (e) {
                console.error("Speech error:", e);
                sap.m.MessageToast.show("Mic permission denied or error ❌");
            };

            recognition.start();
        },
    });
});